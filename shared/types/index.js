"use strict";
// ============================================================
// SHARED TYPES — used by both frontend and backend
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.WS_SERVER_EVENTS = exports.WS_CLIENT_EVENTS = void 0;
// ---- WEBSOCKET EVENTS (Client → Server) ----
exports.WS_CLIENT_EVENTS = {
    JOIN_ROOM: 'join_room',
    LEAVE_ROOM: 'leave_room',
    MOVE_PLAYER: 'move_player',
    UPDATE_STATUS: 'update_status',
    SEND_MESSAGE: 'send_message',
    START_VOICE: 'start_voice',
    STOP_VOICE: 'stop_voice',
    TYPING_START: 'typing_start',
    TYPING_STOP: 'typing_stop',
    OPEN_ZONE: 'open_zone',
    REACT_MESSAGE: 'react_message',
    PING_PRESENCE: 'ping_presence',
    VOICE_SIGNAL: 'voice_signal',
    WAVE_AT: 'wave_at',
    SPEAKING_START: 'speaking_start',
    SPEAKING_STOP: 'speaking_stop',
};
// ---- WEBSOCKET EVENTS (Server → Client) ----
exports.WS_SERVER_EVENTS = {
    ROOM_STATE: 'room_state',
    PLAYER_JOINED: 'player_joined',
    PLAYER_LEFT: 'player_left',
    PLAYER_MOVED: 'player_moved',
    STATUS_UPDATED: 'status_updated',
    MESSAGE_RECEIVED: 'message_received',
    NEARBY_USERS: 'nearby_users',
    PROXIMITY_ENTERED: 'proximity_entered',
    PROXIMITY_LEFT: 'proximity_left',
    VOICE_JOINED: 'voice_joined',
    VOICE_LEFT: 'voice_left',
    SPEAKING_STARTED: 'speaking_started',
    SPEAKING_STOPPED: 'speaking_stopped',
    NOTIFICATION_RECEIVED: 'notification_received',
    ZONE_UPDATED: 'zone_updated',
    ROOM_ANNOUNCEMENT: 'room_announcement',
    PRESENCE_SNAPSHOT: 'presence_snapshot',
    VOICE_SIGNAL: 'voice_signal',
    WAVE_RECEIVED: 'wave_received',
    ERROR: 'error',
};
//# sourceMappingURL=index.js.map