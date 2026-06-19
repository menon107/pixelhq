import { Server as SocketIOServer, Socket } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { verifyAccessToken } from '../config/jwt';
import { PresenceService } from '../modules/presence/presence.service';
import { logger } from '../config/logger';
import type {
  PlayerPresence,
  Position,
  Direction,
  UserStatus,
  AvatarConfig,
  ChatMessage,
} from '../../../shared/types';
import {
  WS_CLIENT_EVENTS,
  WS_SERVER_EVENTS,
} from '../../../shared/types';
import { generateMainOfficeMap, PROXIMITY_DISTANCE } from '../../../shared/constants';
import { distance, getPlayerZone } from '../../../shared/utils';
import { v4 as uuidv4 } from 'uuid';

interface AuthSocket extends Socket {
  userId?: string;
  userName?: string;
  userRole?: string;
  userEmail?: string;
}

export class OfficeGateway {
  private readonly mapConfig = generateMainOfficeMap();

  constructor(
    private readonly io: SocketIOServer,
    private readonly prisma: PrismaClient,
    private readonly presenceService: PresenceService,
  ) {}

  initialize(): void {
    // ---- AUTH MIDDLEWARE ----
    this.io.use(async (socket: AuthSocket, next) => {
      try {
        const token =
          socket.handshake.auth?.token ||
          socket.handshake.headers?.authorization?.replace('Bearer ', '');

        if (!token) return next(new Error('Authentication required'));

        const payload = verifyAccessToken(token);
        socket.userId = payload.sub;
        socket.userEmail = payload.email;
        socket.userRole = payload.role;

        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: { name: true, isActive: true },
        });

        if (!user || !user.isActive) return next(new Error('User not found or deactivated'));

        socket.userName = user.name;
        next();
      } catch (err) {
        next(new Error('Invalid token'));
      }
    });

    // ---- CONNECTION ----
    this.io.on('connection', (socket: AuthSocket) => {
      logger.info(`Socket connected: ${socket.id} (user: ${socket.userName})`);

      this.presenceService.registerSocket(socket.id, socket.userId!);

      // ---- JOIN ROOM ----
      socket.on(WS_CLIENT_EVENTS.JOIN_ROOM, async (payload: { roomId: string }) => {
        try {
          const roomId = payload?.roomId || 'main-office';

          // Leave any existing rooms
          for (const room of socket.rooms) {
            if (room !== socket.id) socket.leave(room);
          }

          socket.join(roomId);

          // Load user data
          const user = await this.prisma.user.findUnique({
            where: { id: socket.userId! },
            include: { avatar: true, status: true, profile: true },
          });

          if (!user) {
            socket.emit(WS_SERVER_EVENTS.ERROR, { message: 'User not found' });
            return;
          }

          const avatarConfig: AvatarConfig = {
            color: user.avatar?.color || '#6366f1',
            skinTone: user.avatar?.skinTone || '#e8d5c4',
            hairColor: user.avatar?.hairColor || '#2d1810',
            outfit: user.avatar?.outfit || 'casual_blue',
          };

          const status: UserStatus = {
            type: (user.status?.statusType as any) || 'available',
            text: user.status?.text || 'Available',
            emoji: user.status?.emoji || '🟢',
            color: user.status?.color || '#10b981',
            isCustom: user.status?.isCustom || false,
            expiresAt: user.status?.expiresAt?.toISOString() ?? null,
          };

          const existingPresence = this.presenceService.getPresence(socket.userId!);
          const isSameRoomReconnect =
            existingPresence !== undefined && existingPresence.roomId === roomId;

          let spawnPos: Position;
          let direction: Direction = 'down';
          let zoneId: string | null = null;

          if (isSameRoomReconnect) {
            spawnPos = existingPresence.position;
            direction = existingPresence.direction;
            zoneId = existingPresence.zoneId;
          } else {
            const lastKnown = await this.presenceService.getLastKnownPosition(
              socket.userId!,
              roomId,
            );
            if (lastKnown) {
              spawnPos = lastKnown.position;
              direction = lastKnown.direction;
              zoneId = lastKnown.zoneId;
            } else {
              const existingPlayers = this.presenceService.getAllPresenceInRoom(roomId);
              spawnPos =
                this.mapConfig.spawnPoints.find(
                  (sp) => !existingPlayers.some((p) => distance(p.position, sp) < 1.5),
                ) ?? this.mapConfig.spawnPoints[0] ?? { x: 7, y: 14 };
              zoneId = getPlayerZone(spawnPos, this.mapConfig.zones)?.id ?? null;
            }
          }

          const presence: PlayerPresence = {
            userId: socket.userId!,
            name: user.name,
            role: user.role as any,
            avatarConfig,
            status,
            position: spawnPos,
            direction,
            isMoving: false,
            isSpeaking: false,
            isTyping: false,
            isIdle: false,
            zoneId,
            roomId,
            updatedAt: Date.now(),
          };

          this.presenceService.setPresence(socket.userId!, presence);
          await this.presenceService.persistPresenceSession(socket.userId!, roomId, socket.id);

          // Load room data
          const [room, recentMessages, announcements] = await Promise.all([
            this.prisma.room.findUnique({
              where: { id: roomId },
              include: { zones: true },
            }),
            this.prisma.message.findMany({
              where: { roomId, isDeleted: false, zoneId: null },
              include: { sender: { include: { avatar: true } } },
              orderBy: { createdAt: 'desc' },
              take: 30,
            }),
            this.prisma.announcement.findMany({
              where: {
                roomId,
                OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
              },
              include: { author: { select: { id: true, name: true } } },
              orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
              take: 5,
            }),
          ]);

          const allPresence = this.presenceService.getAllPresenceInRoom(roomId);

          // Send full room state to the joining user
          socket.emit(WS_SERVER_EVENTS.ROOM_STATE, {
            room: {
              id: room?.id,
              name: room?.name,
              slug: room?.slug,
              mapConfig: this.mapConfig,
              zones: room?.zones,
            },
            players: allPresence,
            myPresence: presence,
            announcements: announcements.map(formatAnnouncement),
            messages: recentMessages
              .reverse()
              .map(formatMessage),
          });

          // Notify others — only for genuinely new joins, not reconnects
          if (!isSameRoomReconnect) {
            socket.to(roomId).emit(WS_SERVER_EVENTS.PLAYER_JOINED, { player: presence });
          } else {
            // Sync current position to others in case their view is stale
            socket.to(roomId).emit(WS_SERVER_EVENTS.PLAYER_MOVED, {
              userId: socket.userId!,
              position: presence.position,
              direction: presence.direction,
              isMoving: false,
              zoneId: presence.zoneId,
            });
          }

          // Create join notification for nearby users
          const nearbyUsers = this.presenceService.getNearbyUsers(socket.userId!);
          for (const nearUser of nearbyUsers) {
            const nearSocket = this.presenceService.getSocketId(nearUser.userId);
            if (nearSocket) {
              this.io.to(nearSocket).emit(WS_SERVER_EVENTS.NOTIFICATION_RECEIVED, {
                id: uuidv4(),
                type: 'join',
                title: 'Nearby',
                body: `${user.name} just joined nearby`,
                createdAt: new Date().toISOString(),
              });
            }
          }

          logger.info(`User ${user.name} joined room ${roomId}`);
        } catch (err) {
          logger.error('JOIN_ROOM error:', err);
          socket.emit(WS_SERVER_EVENTS.ERROR, { message: 'Failed to join room' });
        }
      });

      // ---- MOVE PLAYER ----
      socket.on(
        WS_CLIENT_EVENTS.MOVE_PLAYER,
        (payload: { position: Position; direction: Direction; isMoving: boolean }) => {
          try {
            const updated = this.presenceService.updatePosition(
              socket.userId!,
              payload.position,
              payload.direction,
              payload.isMoving,
            );
            if (!updated) return;

            // Broadcast to room
            socket.to(updated.roomId).emit(WS_SERVER_EVENTS.PLAYER_MOVED, {
              userId: socket.userId!,
              position: updated.position,
              direction: updated.direction,
              isMoving: updated.isMoving,
              zoneId: updated.zoneId,
            });

            // Check proximity
            this.broadcastProximity(socket.userId!, updated.roomId);
          } catch (err) {
            logger.error('MOVE_PLAYER error:', err);
          }
        },
      );

      // ---- UPDATE STATUS ----
      socket.on(WS_CLIENT_EVENTS.UPDATE_STATUS, async (payload: { status: UserStatus }) => {
        try {
          const updated = this.presenceService.updateStatus(socket.userId!, payload.status);
          if (!updated) return;

          // Persist to DB
          await this.prisma.userStatus.upsert({
            where: { userId: socket.userId! },
            update: {
              statusType: payload.status.type as any,
              text: payload.status.text,
              emoji: payload.status.emoji,
              color: payload.status.color,
              isCustom: payload.status.isCustom,
              expiresAt: payload.status.expiresAt ? new Date(payload.status.expiresAt) : null,
            },
            create: {
              userId: socket.userId!,
              statusType: payload.status.type as any,
              text: payload.status.text,
              emoji: payload.status.emoji,
              color: payload.status.color,
              isCustom: payload.status.isCustom,
              expiresAt: payload.status.expiresAt ? new Date(payload.status.expiresAt) : null,
            },
          });

          // Broadcast to room
          this.io.to(updated.roomId).emit(WS_SERVER_EVENTS.STATUS_UPDATED, {
            userId: socket.userId!,
            status: payload.status,
          });
        } catch (err) {
          logger.error('UPDATE_STATUS error:', err);
        }
      });

      // ---- SEND MESSAGE ----
      socket.on(
        WS_CLIENT_EVENTS.SEND_MESSAGE,
        async (payload: { roomId: string; zoneId?: string; content: string; type?: string }) => {
          try {
            if (!payload.content?.trim()) return;

            const presence = this.presenceService.getPresence(socket.userId!);
            if (!presence) return;

            // Check for DND status in quiet zone
            if (presence.status.type === 'do_not_disturb' && !payload.zoneId) {
              socket.emit(WS_SERVER_EVENTS.ERROR, {
                message: 'You are in Do Not Disturb mode',
              });
              return;
            }

            // Rate limiting (simple: max 1 msg/sec)
            const message = await this.prisma.message.create({
              data: {
                senderId: socket.userId!,
                roomId: payload.roomId,
                zoneId: payload.zoneId ?? null,
                content: payload.content.trim().slice(0, 2000),
                type: (payload.type as any) || 'text',
              },
              include: { sender: { include: { avatar: true } } },
            });

            const formatted = formatMessage(message);

            // Emit to room (or zone if specified)
            this.io.to(payload.roomId).emit(WS_SERVER_EVENTS.MESSAGE_RECEIVED, {
              message: formatted,
            });

            // Check for @mentions
            const mentionRegex = /@(\w+)/g;
            let match;
            while ((match = mentionRegex.exec(payload.content)) !== null) {
              const mentioned = await this.prisma.user.findFirst({
                where: { name: { startsWith: match[1], mode: 'insensitive' } },
              });
              if (mentioned && mentioned.id !== socket.userId!) {
                await this.prisma.notification.create({
                  data: {
                    userId: mentioned.id,
                    type: 'mention',
                    title: `${presence.name} mentioned you`,
                    body: payload.content.slice(0, 100),
                    data: { messageId: message.id, roomId: payload.roomId },
                  },
                });

                const mentionedSocket = this.presenceService.getSocketId(mentioned.id);
                if (mentionedSocket) {
                  this.io.to(mentionedSocket).emit(WS_SERVER_EVENTS.NOTIFICATION_RECEIVED, {
                    id: uuidv4(),
                    type: 'mention',
                    title: `${presence.name} mentioned you`,
                    body: payload.content.slice(0, 100),
                    createdAt: new Date().toISOString(),
                  });
                }
              }
            }
          } catch (err) {
            logger.error('SEND_MESSAGE error:', err);
          }
        },
      );

      // ---- SPEAKING ----
      socket.on(WS_CLIENT_EVENTS.SPEAKING_START, () => {
        const updated = this.presenceService.updateSpeaking(socket.userId!, true);
        if (!updated) return;
        socket.to(updated.roomId).emit(WS_SERVER_EVENTS.SPEAKING_STARTED, {
          userId: socket.userId!,
        });
      });

      socket.on(WS_CLIENT_EVENTS.SPEAKING_STOP, () => {
        const updated = this.presenceService.updateSpeaking(socket.userId!, false);
        if (!updated) return;
        socket.to(updated.roomId).emit(WS_SERVER_EVENTS.SPEAKING_STOPPED, {
          userId: socket.userId!,
        });
      });

      // ---- TYPING ----
      socket.on(WS_CLIENT_EVENTS.TYPING_START, () => {
        const updated = this.presenceService.updateTyping(socket.userId!, true);
        if (!updated) return;
        socket.to(updated.roomId).emit('typing_started', { userId: socket.userId! });
      });

      socket.on(WS_CLIENT_EVENTS.TYPING_STOP, () => {
        const updated = this.presenceService.updateTyping(socket.userId!, false);
        if (!updated) return;
        socket.to(updated.roomId).emit('typing_stopped', { userId: socket.userId! });
      });

      // ---- VOICE SIGNALING (WebRTC) ----
      socket.on(
        WS_CLIENT_EVENTS.VOICE_SIGNAL,
        (payload: { targetUserId: string; signal: any; type: string }) => {
          const targetSocket = this.presenceService.getSocketId(payload.targetUserId);
          if (targetSocket) {
            this.io.to(targetSocket).emit(WS_SERVER_EVENTS.VOICE_SIGNAL, {
              fromUserId: socket.userId!,
              signal: payload.signal,
              type: payload.type,
            });
          }
        },
      );

      // ---- WAVE AT USER ----
      socket.on(WS_CLIENT_EVENTS.WAVE_AT, (payload: { targetUserId: string }) => {
        const presence = this.presenceService.getPresence(socket.userId!);
        const targetSocket = this.presenceService.getSocketId(payload.targetUserId);

        if (targetSocket && presence) {
          this.io.to(targetSocket).emit(WS_SERVER_EVENTS.WAVE_RECEIVED, {
            fromUserId: socket.userId!,
            fromName: presence.name,
          });
        }
      });

      // ---- PING PRESENCE ----
      socket.on(WS_CLIENT_EVENTS.PING_PRESENCE, () => {
        this.presenceService.pingPresence(socket.userId!);
      });

      // ---- OPEN ZONE ----
      socket.on(WS_CLIENT_EVENTS.OPEN_ZONE, (payload: { zoneId: string }) => {
        const presence = this.presenceService.getPresence(socket.userId!);
        if (!presence) return;

        socket.to(presence.roomId).emit(WS_SERVER_EVENTS.ZONE_UPDATED, {
          zoneId: payload.zoneId,
          userId: socket.userId!,
          action: 'entered',
        });
      });

      // ---- LEAVE ROOM ----
      socket.on(WS_CLIENT_EVENTS.LEAVE_ROOM, () => {
        this.handleDisconnect(socket);
      });

      // ---- DISCONNECT ----
      socket.on('disconnect', (reason) => {
        logger.info(`Socket disconnected: ${socket.id} (${reason})`);
        this.handleDisconnect(socket);
      });
    });
  }

  private handleDisconnect(socket: AuthSocket): void {
    if (!socket.userId) return;

    const presence = this.presenceService.getPresence(socket.userId);

    this.presenceService.unregisterSocket(socket.id);
    this.presenceService.endPresenceSession(socket.id);

    if (presence) {
      this.io.to(presence.roomId).emit(WS_SERVER_EVENTS.PLAYER_LEFT, {
        userId: socket.userId,
      });
    }
  }

  private broadcastProximity(userId: string, roomId: string): void {
    const player = this.presenceService.getPresence(userId);
    if (!player) return;

    const allInRoom = this.presenceService.getAllPresenceInRoom(roomId);

    // For each player in room, recalculate who is nearby to them
    for (const other of allInRoom) {
      const dist = distance(player.position, other.position);
      const wasNearby = dist <= PROXIMITY_DISTANCE;

      // Notify the other player about proximity changes
      const otherSocket = this.presenceService.getSocketId(other.userId);
      if (otherSocket && other.userId !== userId) {
        const nearbyForOther = allInRoom.filter(
          (p) => p.userId !== other.userId && distance(p.position, other.position) <= PROXIMITY_DISTANCE,
        );

        this.io.to(otherSocket).emit(WS_SERVER_EVENTS.NEARBY_USERS, {
          nearbyUsers: nearbyForOther,
        });
      }
    }

    // Also send to the moving player
    const nearbyForPlayer = allInRoom.filter(
      (p) => p.userId !== userId && distance(player.position, p.position) <= PROXIMITY_DISTANCE,
    );

    const mySocket = this.presenceService.getSocketId(userId);
    if (mySocket) {
      this.io.to(mySocket).emit(WS_SERVER_EVENTS.NEARBY_USERS, {
        nearbyUsers: nearbyForPlayer,
      });
    }
  }
}

function formatMessage(msg: any) {
  return {
    id: msg.id,
    senderId: msg.senderId,
    senderName: msg.sender?.name ?? 'Unknown',
    senderAvatar: msg.sender?.avatar ?? null,
    roomId: msg.roomId,
    zoneId: msg.zoneId,
    content: msg.content,
    type: msg.type,
    reactions: msg.reactions ?? [],
    createdAt: msg.createdAt instanceof Date ? msg.createdAt.toISOString() : msg.createdAt,
  };
}

function formatAnnouncement(ann: any) {
  return {
    id: ann.id,
    authorId: ann.authorId,
    authorName: ann.author?.name ?? 'Admin',
    title: ann.title,
    content: ann.content,
    isPinned: ann.isPinned,
    expiresAt: ann.expiresAt?.toISOString() ?? null,
    createdAt: ann.createdAt instanceof Date ? ann.createdAt.toISOString() : ann.createdAt,
  };
}
