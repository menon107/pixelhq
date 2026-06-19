import type { UserStatus, AvatarConfig, MapConfig } from '../types';
export declare const STATUS_PRESETS: Record<string, Omit<UserStatus, 'isCustom'>>;
export declare const DEFAULT_STATUS: UserStatus;
export declare const DEFAULT_AVATAR: AvatarConfig;
export declare const AVATAR_COLORS: string[];
export declare const TILE: {
    readonly FLOOR: 0;
    readonly WALL: 1;
    readonly DESK: 2;
    readonly MEETING_TABLE: 3;
    readonly COFFEE: 4;
    readonly WHITEBOARD: 5;
    readonly PLANT: 6;
    readonly DOOR: 7;
    readonly WINDOW: 8;
    readonly QUIET_POD: 9;
    readonly HELP_DESK: 10;
    readonly COUCH: 11;
    readonly BOOKSHELF: 12;
    readonly ANNOUNCEMENT_BOARD: 13;
    readonly PROJECT_WALL: 14;
    readonly WATER_COOLER: 15;
    readonly PRINTER: 16;
    readonly SERVER_RACK: 17;
    readonly PODIUM: 18;
    readonly FLOOR_ACCENT: 19;
};
export declare const BLOCKING_TILES: Set<1 | 2 | 3 | 4 | 5 | 6 | 9 | 10 | 11 | 12 | 15 | 16 | 17 | 18>;
export declare const PROXIMITY_DISTANCE = 5;
export declare const VOICE_PROXIMITY_DISTANCE = 4;
export declare const IDLE_TIMEOUT_MS: number;
export declare const PRESENCE_PING_INTERVAL_MS = 10000;
export declare const DEFAULT_ROOM_ID = "main-office";
export declare const MAX_ROOM_USERS = 100;
export declare function generateMainOfficeMap(): MapConfig;
export declare const OFFICE_THEMES: {
    dark: {
        floor: string;
        floorAccent: string;
        wall: string;
        background: string;
    };
    light: {
        floor: string;
        floorAccent: string;
        wall: string;
        background: string;
    };
};
//# sourceMappingURL=index.d.ts.map