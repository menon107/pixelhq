import { PrismaClient } from '@prisma/client';
import type { PlayerPresence, Position, Direction, UserStatus } from '../../../../shared/types';
import { distance, getPlayerZone, getNearbyPlayers } from '../../../../shared/utils';
import { generateMainOfficeMap, PROXIMITY_DISTANCE, IDLE_TIMEOUT_MS } from '../../../../shared/constants';
import { logger } from '../../config/logger';

export class PresenceService {
  // In-memory presence map: userId → PlayerPresence
  private readonly presenceMap = new Map<string, PlayerPresence>();
  // socketId → userId
  private readonly socketToUser = new Map<string, string>();
  // userId → socketId
  private readonly userToSocket = new Map<string, string>();
  // last activity time per userId
  private readonly lastActivity = new Map<string, number>();
  // throttle DB position writes
  private readonly lastDbPersist = new Map<string, number>();
  private readonly persistTimers = new Map<string, NodeJS.Timeout>();

  private readonly mapConfig = generateMainOfficeMap();

  constructor(private readonly prisma: PrismaClient) {
    // Idle detection every 60s
    setInterval(() => this.checkIdleUsers(), 60_000);
  }

  registerSocket(socketId: string, userId: string): void {
    this.socketToUser.set(socketId, userId);
    this.userToSocket.set(userId, socketId);
    this.lastActivity.set(userId, Date.now());
  }

  unregisterSocket(socketId: string): string | null {
    const userId = this.socketToUser.get(socketId) ?? null;
    if (userId) {
      const presence = this.presenceMap.get(userId);
      if (presence) {
        // Persist final position before clearing in-memory state
        void this.persistPositionToDb(userId, presence, socketId);
      }
      this.socketToUser.delete(socketId);
      this.userToSocket.delete(userId);
      this.presenceMap.delete(userId);
      this.lastActivity.delete(userId);
      const timer = this.persistTimers.get(userId);
      if (timer) {
        clearTimeout(timer);
        this.persistTimers.delete(userId);
      }
    }
    return userId;
  }

  getSocketId(userId: string): string | undefined {
    return this.userToSocket.get(userId);
  }

  getUserIdBySocket(socketId: string): string | undefined {
    return this.socketToUser.get(socketId);
  }

  setPresence(userId: string, presence: PlayerPresence): void {
    this.presenceMap.set(userId, presence);
    this.lastActivity.set(userId, Date.now());
  }

  getPresence(userId: string): PlayerPresence | undefined {
    return this.presenceMap.get(userId);
  }

  updatePosition(
    userId: string,
    position: Position,
    direction: Direction,
    isMoving: boolean,
  ): PlayerPresence | null {
    const presence = this.presenceMap.get(userId);
    if (!presence) return null;

    const zone = getPlayerZone(position, this.mapConfig.zones);
    const updated: PlayerPresence = {
      ...presence,
      position,
      direction,
      isMoving,
      zoneId: zone?.id ?? null,
      updatedAt: Date.now(),
    };

    this.presenceMap.set(userId, updated);
    this.lastActivity.set(userId, Date.now());
    this.schedulePositionPersist(userId, updated);
    return updated;
  }

  updateStatus(userId: string, status: UserStatus): PlayerPresence | null {
    const presence = this.presenceMap.get(userId);
    if (!presence) return null;

    const updated: PlayerPresence = { ...presence, status, updatedAt: Date.now() };
    this.presenceMap.set(userId, updated);
    return updated;
  }

  updateSpeaking(userId: string, isSpeaking: boolean): PlayerPresence | null {
    const presence = this.presenceMap.get(userId);
    if (!presence) return null;
    const updated = { ...presence, isSpeaking, updatedAt: Date.now() };
    this.presenceMap.set(userId, updated);
    return updated;
  }

  updateTyping(userId: string, isTyping: boolean): PlayerPresence | null {
    const presence = this.presenceMap.get(userId);
    if (!presence) return null;
    const updated = { ...presence, isTyping, updatedAt: Date.now() };
    this.presenceMap.set(userId, updated);
    return updated;
  }

  pingPresence(userId: string): void {
    this.lastActivity.set(userId, Date.now());
    const presence = this.presenceMap.get(userId);
    if (presence) {
      this.presenceMap.set(userId, { ...presence, isIdle: false, updatedAt: Date.now() });
    }
  }

  getAllPresenceInRoom(roomId: string): PlayerPresence[] {
    return Array.from(this.presenceMap.values()).filter((p) => p.roomId === roomId);
  }

  getNearbyUsers(userId: string): PlayerPresence[] {
    const player = this.presenceMap.get(userId);
    if (!player) return [];
    const others = this.getAllPresenceInRoom(player.roomId);
    return getNearbyPlayers(player, others, PROXIMITY_DISTANCE);
  }

  getOccupancyByZone(roomId: string): Record<string, number> {
    const all = this.getAllPresenceInRoom(roomId);
    const result: Record<string, number> = {};
    for (const p of all) {
      if (p.zoneId) result[p.zoneId] = (result[p.zoneId] ?? 0) + 1;
    }
    return result;
  }

  private checkIdleUsers(): void {
    const now = Date.now();
    for (const [userId, lastSeen] of this.lastActivity.entries()) {
      const idle = now - lastSeen > IDLE_TIMEOUT_MS;
      const presence = this.presenceMap.get(userId);
      if (presence && presence.isIdle !== idle) {
        this.presenceMap.set(userId, { ...presence, isIdle: idle, updatedAt: now });
        logger.debug(`User ${userId} idle state: ${idle}`);
      }
    }
  }

  async persistPresenceSession(userId: string, roomId: string, socketId: string): Promise<void> {
    try {
      const presence = this.presenceMap.get(userId);
      await this.prisma.presenceSession.upsert({
        where: { userId_socketId: { userId, socketId } },
        update: {
          leftAt: null,
          lastPingAt: new Date(),
          roomId,
          ...(presence && {
            posX: presence.position.x,
            posY: presence.position.y,
            direction: presence.direction,
            isMoving: presence.isMoving,
            zoneId: presence.zoneId,
          }),
        },
        create: {
          userId,
          roomId,
          socketId,
          posX: presence?.position.x ?? 7,
          posY: presence?.position.y ?? 14,
          direction: presence?.direction ?? 'down',
          zoneId: presence?.zoneId ?? null,
        },
      });
    } catch (err) {
      logger.warn('Could not persist presence session:', err);
    }
  }

  async getLastKnownPosition(
    userId: string,
    roomId: string,
  ): Promise<{ position: Position; direction: Direction; zoneId: string | null } | null> {
    try {
      const session = await this.prisma.presenceSession.findFirst({
        where: { userId, roomId },
        orderBy: { lastPingAt: 'desc' },
      });
      if (!session) return null;
      return {
        position: { x: session.posX, y: session.posY },
        direction: session.direction as Direction,
        zoneId: session.zoneId,
      };
    } catch (err) {
      logger.warn('Could not load last known position:', err);
      return null;
    }
  }

  private schedulePositionPersist(userId: string, presence: PlayerPresence): void {
    const now = Date.now();
    const last = this.lastDbPersist.get(userId) ?? 0;
    if (now - last >= 2000) {
      void this.persistPositionToDb(userId, presence);
      return;
    }

    if (this.persistTimers.has(userId)) return;
    this.persistTimers.set(
      userId,
      setTimeout(() => {
        this.persistTimers.delete(userId);
        const current = this.presenceMap.get(userId);
        if (current) void this.persistPositionToDb(userId, current);
      }, 2000 - (now - last)),
    );
  }

  private async persistPositionToDb(
    userId: string,
    presence: PlayerPresence,
    socketId?: string,
  ): Promise<void> {
    const sid = socketId ?? this.userToSocket.get(userId);
    if (!sid) return;

    this.lastDbPersist.set(userId, Date.now());
    try {
      await this.prisma.presenceSession.updateMany({
        where: { userId, socketId: sid, leftAt: null },
        data: {
          posX: presence.position.x,
          posY: presence.position.y,
          direction: presence.direction,
          isMoving: presence.isMoving,
          zoneId: presence.zoneId,
          lastPingAt: new Date(),
        },
      });
    } catch (err) {
      logger.warn('Could not persist position:', err);
    }
  }

  async endPresenceSession(socketId: string): Promise<void> {
    try {
      await this.prisma.presenceSession.updateMany({
        where: { socketId, leftAt: null },
        data: { leftAt: new Date() },
      });
    } catch (err) {
      logger.warn('Could not end presence session:', err);
    }
  }
}
