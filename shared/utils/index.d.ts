import type { Position, PlayerPresence, ZoneConfig } from '../types';
export declare function distance(a: Position, b: Position): number;
export declare function getPlayerZone(position: Position, zones: ZoneConfig[]): ZoneConfig | null;
export declare function getNearbyPlayers(player: PlayerPresence, others: PlayerPresence[], proximityDistance: number): PlayerPresence[];
export declare function canWalkOn(tiles: number[][], x: number, y: number): boolean;
export declare function getSpawnPosition(spawnPoints: Position[], occupiedPositions: Position[], tileSize?: number): Position;
export declare function generateId(): string;
export declare function initials(name: string): string;
export declare function formatRelativeTime(date: string | Date): string;
export declare function clamp(val: number, min: number, max: number): number;
//# sourceMappingURL=index.d.ts.map