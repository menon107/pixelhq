export type UserRole = 'admin' | 'member' | 'guest';
export type StatusType = 'available' | 'in_meeting' | 'deep_work' | 'on_break' | 'do_not_disturb' | 'away' | 'reviewing' | 'coding' | 'debugging' | 'presenting' | 'afk';
export type ZoneType = 'work' | 'meeting' | 'social' | 'creative' | 'focus' | 'support';
export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Position {
    x: number;
    y: number;
}
export interface UserStatus {
    type: StatusType;
    text: string;
    emoji: string;
    color: string;
    expiresAt?: string | null;
    isCustom: boolean;
}
export interface AvatarConfig {
    color: string;
    skinTone: string;
    hairColor: string;
    outfit: string;
}
export interface PublicUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    headline: string;
    department: string;
    avatarConfig: AvatarConfig;
    status: UserStatus;
    isOnline: boolean;
    lastActiveAt: string;
}
export interface PlayerPresence {
    userId: string;
    name: string;
    role: UserRole;
    avatarConfig: AvatarConfig;
    status: UserStatus;
    position: Position;
    direction: Direction;
    isMoving: boolean;
    isSpeaking: boolean;
    isTyping: boolean;
    isIdle: boolean;
    zoneId: string | null;
    roomId: string;
    updatedAt: number;
}
export interface Room {
    id: string;
    name: string;
    slug: string;
    maxUsers: number;
    isPublic: boolean;
    theme: string;
    mapConfig: MapConfig;
    occupantCount: number;
}
export interface MapConfig {
    width: number;
    height: number;
    tileSize: number;
    tiles: number[][];
    zones: ZoneConfig[];
    spawnPoints: Position[];
    collisionLayer: number[][];
}
export interface ZoneConfig {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: ZoneType;
    x: number;
    y: number;
    width: number;
    height: number;
    maxOccupants: number;
    description: string;
    features: string[];
}
export interface ChatMessage {
    id: string;
    senderId: string;
    senderName: string;
    senderAvatar: AvatarConfig;
    roomId: string;
    zoneId: string | null;
    content: string;
    type: 'text' | 'emote' | 'system' | 'announcement';
    createdAt: string;
    reactions: MessageReaction[];
}
export interface MessageReaction {
    emoji: string;
    count: number;
    userIds: string[];
}
export interface Notification {
    id: string;
    userId: string;
    type: 'mention' | 'join' | 'leave' | 'proximity' | 'announcement' | 'invite' | 'system';
    title: string;
    body: string;
    data?: Record<string, unknown>;
    isRead: boolean;
    createdAt: string;
}
export interface VoiceSession {
    id: string;
    roomId: string;
    zoneId: string | null;
    participants: VoiceParticipant[];
    startedAt: string;
    isActive: boolean;
}
export interface VoiceParticipant {
    userId: string;
    name: string;
    avatarConfig: AvatarConfig;
    isMuted: boolean;
    isSpeaking: boolean;
    joinedAt: string;
}
export interface Announcement {
    id: string;
    authorId: string;
    authorName: string;
    title: string;
    content: string;
    isPinned: boolean;
    expiresAt: string | null;
    createdAt: string;
}
export interface StickyNote {
    id: string;
    zoneId: string;
    authorId: string;
    authorName: string;
    content: string;
    color: string;
    position: Position;
    createdAt: string;
}
export declare const WS_CLIENT_EVENTS: {
    readonly JOIN_ROOM: "join_room";
    readonly LEAVE_ROOM: "leave_room";
    readonly MOVE_PLAYER: "move_player";
    readonly UPDATE_STATUS: "update_status";
    readonly SEND_MESSAGE: "send_message";
    readonly START_VOICE: "start_voice";
    readonly STOP_VOICE: "stop_voice";
    readonly TYPING_START: "typing_start";
    readonly TYPING_STOP: "typing_stop";
    readonly OPEN_ZONE: "open_zone";
    readonly REACT_MESSAGE: "react_message";
    readonly PING_PRESENCE: "ping_presence";
    readonly VOICE_SIGNAL: "voice_signal";
    readonly WAVE_AT: "wave_at";
    readonly SPEAKING_START: "speaking_start";
    readonly SPEAKING_STOP: "speaking_stop";
};
export declare const WS_SERVER_EVENTS: {
    readonly ROOM_STATE: "room_state";
    readonly PLAYER_JOINED: "player_joined";
    readonly PLAYER_LEFT: "player_left";
    readonly PLAYER_MOVED: "player_moved";
    readonly STATUS_UPDATED: "status_updated";
    readonly MESSAGE_RECEIVED: "message_received";
    readonly NEARBY_USERS: "nearby_users";
    readonly PROXIMITY_ENTERED: "proximity_entered";
    readonly PROXIMITY_LEFT: "proximity_left";
    readonly VOICE_JOINED: "voice_joined";
    readonly VOICE_LEFT: "voice_left";
    readonly SPEAKING_STARTED: "speaking_started";
    readonly SPEAKING_STOPPED: "speaking_stopped";
    readonly NOTIFICATION_RECEIVED: "notification_received";
    readonly ZONE_UPDATED: "zone_updated";
    readonly ROOM_ANNOUNCEMENT: "room_announcement";
    readonly PRESENCE_SNAPSHOT: "presence_snapshot";
    readonly VOICE_SIGNAL: "voice_signal";
    readonly WAVE_RECEIVED: "wave_received";
    readonly ERROR: "error";
};
export interface JoinRoomPayload {
    roomId: string;
    spawnPosition?: Position;
}
export interface MovePlayerPayload {
    position: Position;
    direction: Direction;
    isMoving: boolean;
}
export interface UpdateStatusPayload {
    status: UserStatus;
}
export interface SendMessagePayload {
    roomId: string;
    zoneId?: string;
    content: string;
    type?: 'text' | 'emote';
}
export interface VoiceSignalPayload {
    targetUserId: string;
    signal: RTCSessionDescriptionInit | RTCIceCandidateInit;
    type: 'offer' | 'answer' | 'ice-candidate';
}
export interface RoomStatePayload {
    room: Room;
    players: PlayerPresence[];
    announcements: Announcement[];
    messages: ChatMessage[];
}
export interface ProximityPayload {
    nearbyUsers: PlayerPresence[];
}
//# sourceMappingURL=index.d.ts.map