import type { Position, PlayerPresence, ZoneConfig } from '../types';
import { BLOCKING_TILES } from '../constants';

export function distance(a: Position, b: Position): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function getPlayerZone(
  position: Position,
  zones: ZoneConfig[],
): ZoneConfig | null {
  return (
    zones.find(
      (z) =>
        position.x >= z.x &&
        position.x < z.x + z.width &&
        position.y >= z.y &&
        position.y < z.y + z.height,
    ) ?? null
  );
}

export function getNearbyPlayers(
  player: PlayerPresence,
  others: PlayerPresence[],
  proximityDistance: number,
): PlayerPresence[] {
  return others.filter(
    (other) =>
      other.userId !== player.userId &&
      distance(player.position, other.position) <= proximityDistance,
  );
}

export function canWalkOn(
  tiles: number[][],
  x: number,
  y: number,
): boolean {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || iy >= tiles.length || ix >= (tiles[0]?.length ?? 0)) return false;
  return !BLOCKING_TILES.has(tiles[iy][ix] as any);
}

export function getSpawnPosition(
  spawnPoints: Position[],
  occupiedPositions: Position[],
  tileSize = 48,
): Position {
  const CLEARANCE = 1.5;
  for (const sp of spawnPoints) {
    const occupied = occupiedPositions.some((op) => distance(sp, op) < CLEARANCE);
    if (!occupied) return { ...sp };
  }
  // Fallback: return first spawn point
  return spawnPoints[0] ?? { x: 7, y: 14 };
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function formatRelativeTime(date: string | Date): string {
  const ms = Date.now() - new Date(date).getTime();
  const secs = Math.floor(ms / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
