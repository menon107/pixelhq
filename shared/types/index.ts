// ============================================================
// SHARED TYPES — used by both frontend and backend
// ============================================================

export type UserRole = 'admin' | 'member' | 'guest';

export type StatusType =
  | 'available'
  | 'in_meeting'
  | 'deep_work'
  | 'on_break'
  | 'do_not_disturb'
  | 'away'
  | 'reviewing'
  | 'coding'
  | 'debugging'
  | 'presenting'
  | 'afk';

export type ZoneType = 'work' | 'meeting' | 'social' | 'creative' | 'focus' | 'support';

export type Direction = 'up' | 'down' | 'left' | 'right';

// ---- POSITION ----
export interface Position {
  x: number;
  y: number;
}

// ---- STATUS ----
export interface UserStatus {
  type: StatusType;
  text: string;
  emoji: string;
  color: string;
  expiresAt?: string | null;
  isCustom: boolean;
}

// ---- AVATAR ----
export interface AvatarConfig {
  color: string;
  skinTone: string;
  hairColor: string;
  outfit: string;
}

// ---- USER (public view) ----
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

// ---- PRESENCE ----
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

// ---- ROOM ----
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

// ---- MAP ----
export interface MapConfig {
  width: number;
  height: number;
  tileSize: number;
  tiles: number[][];
  zones: ZoneConfig[];
  spawnPoints: Position[];
  collisionLayer: number[][];
}

// ---- ZONE ----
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

// ---- CHAT MESSAGE ----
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

// ---- NOTIFICATION ----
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

// ---- VOICE SESSION ----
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

// ---- ANNOUNCEMENT ----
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

// ---- WHITEBOARD NOTE ----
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

// ---- WEBSOCKET EVENTS (Client → Server) ----
export const WS_CLIENT_EVENTS = {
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
} as const;

// ---- WEBSOCKET EVENTS (Server → Client) ----
export const WS_SERVER_EVENTS = {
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
} as const;

// ---- PAYLOAD TYPES ----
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
