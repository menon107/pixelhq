"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OFFICE_THEMES = exports.MAX_ROOM_USERS = exports.DEFAULT_ROOM_ID = exports.PRESENCE_PING_INTERVAL_MS = exports.IDLE_TIMEOUT_MS = exports.VOICE_PROXIMITY_DISTANCE = exports.PROXIMITY_DISTANCE = exports.BLOCKING_TILES = exports.TILE = exports.AVATAR_COLORS = exports.DEFAULT_AVATAR = exports.DEFAULT_STATUS = exports.STATUS_PRESETS = void 0;
exports.generateMainOfficeMap = generateMainOfficeMap;
// ---- STATUS PRESETS ----
exports.STATUS_PRESETS = {
    available: { type: 'available', text: 'Available', emoji: '🟢', color: '#10b981' },
    in_meeting: { type: 'in_meeting', text: 'In a Meeting', emoji: '🔴', color: '#ef4444' },
    deep_work: { type: 'deep_work', text: 'Deep Work', emoji: '🎧', color: '#6b7280' },
    on_break: { type: 'on_break', text: 'On Break', emoji: '☕', color: '#f59e0b' },
    do_not_disturb: { type: 'do_not_disturb', text: 'Do Not Disturb', emoji: '🚫', color: '#ef4444' },
    away: { type: 'away', text: 'Away', emoji: '🌙', color: '#6b7280' },
    reviewing: { type: 'reviewing', text: 'Reviewing', emoji: '👀', color: '#3b82f6' },
    coding: { type: 'coding', text: 'Coding', emoji: '💻', color: '#6366f1' },
    debugging: { type: 'debugging', text: 'Debugging', emoji: '🐛', color: '#a855f7' },
    presenting: { type: 'presenting', text: 'Presenting', emoji: '🎤', color: '#ec4899' },
    afk: { type: 'afk', text: 'AFK', emoji: '💤', color: '#6b7280' },
};
exports.DEFAULT_STATUS = {
    type: 'available',
    text: 'Available',
    emoji: '🟢',
    color: '#10b981',
    isCustom: false,
};
// ---- AVATAR DEFAULTS ----
exports.DEFAULT_AVATAR = {
    color: '#6366f1',
    skinTone: '#e8d5c4',
    hairColor: '#2d1810',
    outfit: 'casual_blue',
};
exports.AVATAR_COLORS = [
    '#6366f1', '#a855f7', '#ec4899', '#ef4444',
    '#f59e0b', '#10b981', '#3b82f6', '#06b6d4',
    '#8b5cf6', '#14b8a6', '#f97316', '#84cc16',
];
// ---- MAP TILES ----
exports.TILE = {
    FLOOR: 0,
    WALL: 1,
    DESK: 2,
    MEETING_TABLE: 3,
    COFFEE: 4,
    WHITEBOARD: 5,
    PLANT: 6,
    DOOR: 7,
    WINDOW: 8,
    QUIET_POD: 9,
    HELP_DESK: 10,
    COUCH: 11,
    BOOKSHELF: 12,
    ANNOUNCEMENT_BOARD: 13,
    PROJECT_WALL: 14,
    WATER_COOLER: 15,
    PRINTER: 16,
    SERVER_RACK: 17,
    PODIUM: 18,
    FLOOR_ACCENT: 19,
};
// ---- COLLISION MAP (which tiles block movement) ----
exports.BLOCKING_TILES = new Set([
    exports.TILE.WALL, exports.TILE.DESK, exports.TILE.MEETING_TABLE, exports.TILE.COFFEE,
    exports.TILE.WHITEBOARD, exports.TILE.PLANT, exports.TILE.BOOKSHELF, exports.TILE.HELP_DESK,
    exports.TILE.COUCH, exports.TILE.WATER_COOLER, exports.TILE.PRINTER, exports.TILE.SERVER_RACK,
    exports.TILE.PODIUM, exports.TILE.QUIET_POD,
]);
// ---- PROXIMITY SETTINGS ----
exports.PROXIMITY_DISTANCE = 5; // tiles
exports.VOICE_PROXIMITY_DISTANCE = 4; // tiles
exports.IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
exports.PRESENCE_PING_INTERVAL_MS = 10000; // 10s
// ---- ROOM CONFIG ----
exports.DEFAULT_ROOM_ID = 'main-office';
exports.MAX_ROOM_USERS = 100;
// ---- MAIN OFFICE MAP (32x24 grid) ----
function generateMainOfficeMap() {
    const W = 32, H = 24;
    const tiles = [];
    for (let y = 0; y < H; y++) {
        tiles.push(new Array(W).fill(exports.TILE.FLOOR));
    }
    // Outer walls
    for (let x = 0; x < W; x++) {
        tiles[0][x] = exports.TILE.WALL;
        tiles[H - 1][x] = exports.TILE.WALL;
    }
    for (let y = 0; y < H; y++) {
        tiles[y][0] = exports.TILE.WALL;
        tiles[y][W - 1] = exports.TILE.WALL;
    }
    // Top divider (lobby vs work area)
    for (let x = 1; x < 15; x++) {
        if (x !== 6 && x !== 7)
            tiles[8][x] = exports.TILE.WALL;
    }
    for (let x = 15; x < W - 1; x++) {
        if (x !== 22 && x !== 23)
            tiles[8][x] = exports.TILE.WALL;
    }
    // Vertical dividers
    for (let y = 1; y < 8; y++) {
        if (y !== 4 && y !== 5)
            tiles[y][15] = exports.TILE.WALL;
    }
    for (let y = 9; y < H - 1; y++) {
        if (y !== 12 && y !== 13 && y !== 17 && y !== 18)
            tiles[y][15] = exports.TILE.WALL;
    }
    for (let y = 1; y < 8; y++) {
        if (y !== 4 && y !== 5)
            tiles[y][22] = exports.TILE.WALL;
    }
    for (let y = 9; y < H - 1; y++) {
        if (y !== 12 && y !== 13 && y !== 17 && y !== 18)
            tiles[y][22] = exports.TILE.WALL;
    }
    // Horizontal divider (whiteboard/projects from quiet/helpdesk)
    for (let x = 15; x < W - 1; x++) {
        if (x !== 17 && x !== 18)
            tiles[16][x] = exports.TILE.WALL;
    }
    // Work desks (top-left zone)
    const deskPositions = [[3, 2], [4, 2], [5, 2], [7, 2], [8, 2], [9, 2], [11, 2], [12, 2], [13, 2], [3, 4], [4, 4], [5, 4], [7, 4], [8, 4]];
    deskPositions.forEach(([x, y]) => { tiles[y][x] = exports.TILE.DESK; });
    // Meeting tables (top-center zone)
    [[17, 2], [18, 2], [17, 4], [18, 4], [19, 2], [19, 4], [20, 2], [20, 4]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.MEETING_TABLE; });
    // Coffee corner (top-right zone)
    [[24, 2], [25, 2], [24, 4], [25, 4]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.COFFEE; });
    tiles[3][27] = exports.TILE.WATER_COOLER;
    tiles[2][27] = exports.TILE.BOOKSHELF;
    // Couch in lobby
    [[3, 10], [4, 10], [5, 10], [3, 12], [4, 12]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.COUCH; });
    // Announcement board
    [[7, 10], [8, 10], [9, 10]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.ANNOUNCEMENT_BOARD; });
    // Whiteboard (center-left)
    [[17, 10], [18, 10], [19, 10], [20, 10]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.WHITEBOARD; });
    // Project wall (center-right)
    [[24, 10], [25, 10], [26, 10], [27, 10], [24, 11], [25, 11], [26, 11], [27, 11]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.PROJECT_WALL; });
    // Quiet zone pods (bottom-center)
    [[17, 19], [18, 19], [19, 19], [17, 21], [18, 21]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.QUIET_POD; });
    // Help desk (bottom-right)
    [[24, 18], [25, 18], [24, 20], [25, 20]].forEach(([x, y]) => { tiles[y][x] = exports.TILE.HELP_DESK; });
    // Plants
    [[1, 1], [W - 2, 1], [1, H - 2], [W - 2, H - 2], [14, 3], [14, 6], [14, 11], [21, 3], [21, 6], [21, 11], [1, 8], [1, 16]].forEach(([x, y]) => {
        if (y >= 0 && y < H && x >= 0 && x < W)
            tiles[y][x] = exports.TILE.PLANT;
    });
    // Windows
    for (let x = 3; x < 12; x += 2) {
        tiles[0][x] = exports.TILE.WINDOW;
    }
    for (let x = 17; x < 30; x += 3) {
        tiles[0][x] = exports.TILE.WINDOW;
    }
    for (let y = 2; y < 22; y += 3) {
        tiles[y][W - 1] = exports.TILE.WINDOW;
    }
    // Doors
    tiles[8][6] = exports.TILE.DOOR;
    tiles[8][7] = exports.TILE.DOOR;
    tiles[4][15] = exports.TILE.DOOR;
    tiles[5][15] = exports.TILE.DOOR;
    tiles[4][22] = exports.TILE.DOOR;
    tiles[5][22] = exports.TILE.DOOR;
    tiles[12][15] = exports.TILE.DOOR;
    tiles[13][15] = exports.TILE.DOOR;
    tiles[12][22] = exports.TILE.DOOR;
    tiles[13][22] = exports.TILE.DOOR;
    tiles[17][17] = exports.TILE.DOOR;
    tiles[17][18] = exports.TILE.DOOR;
    // Floor accents (carpet in lobby)
    for (let y = 9; y < 16; y++) {
        for (let x = 1; x < 15; x++) {
            if (tiles[y][x] === exports.TILE.FLOOR && (x + y) % 3 === 0)
                tiles[y][x] = exports.TILE.FLOOR_ACCENT;
        }
    }
    const zones = [
        {
            id: 'lobby', name: 'Reception', icon: '🏢', color: '#6366f1',
            type: 'social', x: 1, y: 9, width: 13, height: 14,
            maxOccupants: 20, description: 'Welcome area for guests and new arrivals.',
            features: ['announcements', 'visitor_checkin', 'directory'],
        },
        {
            id: 'work_desks', name: 'Work Desks', icon: '💻', color: '#3b82f6',
            type: 'work', x: 1, y: 1, width: 13, height: 7,
            maxOccupants: 15, description: 'Focused work area with assigned desks. Deep work mode available.',
            features: ['focus_mode', 'desk_booking', 'reduced_notifications'],
        },
        {
            id: 'meeting_room', name: 'Meeting Room', icon: '🎯', color: '#10b981',
            type: 'meeting', x: 16, y: 1, width: 6, height: 7,
            maxOccupants: 8, description: 'Private group discussion space with voice and whiteboard.',
            features: ['voice_chat', 'whiteboard', 'screen_share', 'notes'],
        },
        {
            id: 'coffee_corner', name: 'Coffee Corner', icon: '☕', color: '#f59e0b',
            type: 'social', x: 23, y: 1, width: 8, height: 7,
            maxOccupants: 10, description: 'Informal lounge for breaks and casual conversation.',
            features: ['casual_chat', 'break_mode', 'music'],
        },
        {
            id: 'whiteboard', name: 'Whiteboard', icon: '✏️', color: '#a855f7',
            type: 'creative', x: 16, y: 9, width: 6, height: 7,
            maxOccupants: 8, description: 'Collaborative brainstorming with sticky notes and diagrams.',
            features: ['sticky_notes', 'drawing', 'voting'],
        },
        {
            id: 'project_wall', name: 'Project Wall', icon: '📋', color: '#ec4899',
            type: 'work', x: 23, y: 9, width: 8, height: 7,
            maxOccupants: 10, description: 'Pinned updates, task boards, links, and milestones.',
            features: ['pinned_tasks', 'links', 'milestones', 'demo_mode'],
        },
        {
            id: 'quiet_zone', name: 'Quiet Zone', icon: '🎧', color: '#6b7280',
            type: 'focus', x: 16, y: 17, width: 6, height: 6,
            maxOccupants: 6, description: 'Deep focus pods. Notifications silenced. No voice.',
            features: ['do_not_disturb', 'focus_timer', 'music'],
        },
        {
            id: 'help_desk', name: 'Help Desk', icon: '🛟', color: '#ef4444',
            type: 'support', x: 23, y: 17, width: 8, height: 6,
            maxOccupants: 5, description: 'Support requests, questions, and IT help.',
            features: ['ticket_system', 'screen_share', 'queue'],
        },
    ];
    const spawnPoints = [
        [3, 14], [5, 14], [7, 14], [9, 14], [11, 14],
        [3, 17], [5, 17], [7, 17], [9, 17], [11, 17],
        [3, 20], [5, 20], [7, 20],
    ];
    return {
        width: W,
        height: H,
        tileSize: 48,
        tiles,
        zones,
        spawnPoints: spawnPoints.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 })),
        collisionLayer: tiles.map(row => row.map(t => exports.BLOCKING_TILES.has(t) ? 1 : 0)),
    };
}
// ---- THEME ----
exports.OFFICE_THEMES = {
    dark: {
        floor: '#131720',
        floorAccent: '#161b26',
        wall: '#0d0f14',
        background: '#0a0c10',
    },
    light: {
        floor: '#f0f2f5',
        floorAccent: '#e8ebf0',
        wall: '#c0c8d8',
        background: '#dde2ea',
    },
};
//# sourceMappingURL=index.js.map