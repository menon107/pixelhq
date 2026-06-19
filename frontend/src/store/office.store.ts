import { create } from 'zustand';
import type {
  PlayerPresence,
  ChatMessage,
  Notification,
  Announcement,
  ZoneConfig,
  UserStatus,
} from '@shared/types';

interface OfficeState {
  // Room
  roomId: string;
  roomName: string;
  mapConfig: any | null;
  zones: ZoneConfig[];

  // Players
  myPresence: PlayerPresence | null;
  players: Map<string, PlayerPresence>;

  // Communication
  messages: ChatMessage[];
  notifications: Notification[];
  unreadCount: number;
  announcements: Announcement[];

  // Proximity
  nearbyUsers: PlayerPresence[];
  isInProximity: boolean;

  // Voice
  isInVoice: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  voiceParticipants: PlayerPresence[];

  // UI State
  activeZoneId: string | null;
  showMinimap: boolean;
  showPeoplePanel: boolean;
  activeRightTab: 'zone' | 'voice' | 'feed' | 'chat';
  isStatusModalOpen: boolean;
  isZoneModalOpen: boolean;
  zoneModalId: string | null;
  searchQuery: string;

  // Actions
  setRoomData: (data: { roomId: string; roomName: string; mapConfig: any; zones: ZoneConfig[] }) => void;
  setMyPresence: (presence: PlayerPresence) => void;
  setPlayers: (players: PlayerPresence[]) => void;
  addPlayer: (player: PlayerPresence) => void;
  removePlayer: (userId: string) => void;
  updatePlayerPosition: (userId: string, data: Partial<PlayerPresence>) => void;
  updatePlayerStatus: (userId: string, status: UserStatus) => void;
  setNearbyUsers: (users: PlayerPresence[]) => void;
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addNotification: (notif: Notification) => void;
  setNotifications: (notifs: Notification[]) => void;
  markNotificationRead: (id: string) => void;
  clearUnread: () => void;
  setAnnouncements: (announcements: Announcement[]) => void;
  setActiveZone: (zoneId: string | null) => void;
  toggleMinimap: () => void;
  setActiveRightTab: (tab: 'zone' | 'voice' | 'feed' | 'chat') => void;
  openZoneModal: (zoneId: string) => void;
  closeZoneModal: () => void;
  setStatusModalOpen: (open: boolean) => void;
  setSearchQuery: (q: string) => void;
  setVoice: (data: { isInVoice?: boolean; isMuted?: boolean; isSpeaking?: boolean }) => void;
  reset: () => void;
}

const initialState = {
  roomId: 'main-office',
  roomName: 'Main Office',
  mapConfig: null,
  zones: [],
  myPresence: null,
  players: new Map<string, PlayerPresence>(),
  messages: [],
  notifications: [],
  unreadCount: 0,
  announcements: [],
  nearbyUsers: [],
  isInProximity: false,
  isInVoice: false,
  isMuted: true,
  isSpeaking: false,
  voiceParticipants: [],
  activeZoneId: null,
  showMinimap: false,
  showPeoplePanel: true,
  activeRightTab: 'zone' as const,
  isStatusModalOpen: false,
  isZoneModalOpen: false,
  zoneModalId: null,
  searchQuery: '',
};

export const useOfficeStore = create<OfficeState>((set, get) => ({
  ...initialState,

  setRoomData: (data) =>
    set({
      roomId: data.roomId,
      roomName: data.roomName,
      mapConfig: data.mapConfig,
      zones: data.zones,
    }),

  setMyPresence: (presence) => set({ myPresence: presence }),

  setPlayers: (players) => {
    const map = new Map<string, PlayerPresence>();
    players.forEach((p) => map.set(p.userId, p));
    set({ players: map });
  },

  addPlayer: (player) => {
    set((state) => {
      const next = new Map(state.players);
      next.set(player.userId, player);
      return { players: next };
    });
  },

  removePlayer: (userId) => {
    set((state) => {
      const next = new Map(state.players);
      next.delete(userId);
      return { players: next };
    });
  },

  updatePlayerPosition: (userId, data) => {
    set((state) => {
      const existing = state.players.get(userId);
      const next = new Map(state.players);
      if (existing) {
        next.set(userId, { ...existing, ...data });
      } else if (data.position) {
        // Late-arriving move before player_joined — create minimal entry
        next.set(userId, {
          userId,
          name: 'Unknown',
          role: 'member',
          avatarConfig: { color: '#6366f1', skinTone: '#e8d5c4', hairColor: '#2d1810', outfit: 'casual_blue' },
          status: { type: 'available', text: 'Available', emoji: '🟢', color: '#10b981', isCustom: false, expiresAt: null },
          position: data.position,
          direction: data.direction ?? 'down',
          isMoving: data.isMoving ?? false,
          isSpeaking: data.isSpeaking ?? false,
          isTyping: false,
          isIdle: false,
          zoneId: data.zoneId ?? null,
          roomId: state.roomId,
          updatedAt: Date.now(),
        } as PlayerPresence);
      } else {
        return {};
      }
      return { players: next };
    });
  },

  updatePlayerStatus: (userId, status) => {
    const { myPresence } = get();
    if (myPresence?.userId === userId) {
      set({ myPresence: { ...myPresence, status } });
    }
    set((state) => {
      const existing = state.players.get(userId);
      if (!existing) return {};
      const next = new Map(state.players);
      next.set(userId, { ...existing, status });
      return { players: next };
    });
  },

  setNearbyUsers: (users) =>
    set({ nearbyUsers: users, isInProximity: users.length > 0 }),

  addMessage: (message) =>
    set((state) => {
      if (state.messages.some((m) => m.id === message.id)) return {};
      return { messages: [...state.messages.slice(-199), message] };
    }),

  setMessages: (messages) => set({ messages }),

  addNotification: (notif) =>
    set((state) => ({
      notifications: [notif, ...state.notifications.slice(0, 49)],
      unreadCount: state.unreadCount + 1,
    })),

  setNotifications: (notifs) =>
    set({ notifications: notifs, unreadCount: notifs.filter((n) => !n.isRead).length }),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),

  clearUnread: () => set({ unreadCount: 0 }),

  setAnnouncements: (announcements) => set({ announcements }),

  setActiveZone: (zoneId) => set({ activeZoneId: zoneId }),

  toggleMinimap: () => set((state) => ({ showMinimap: !state.showMinimap })),

  setActiveRightTab: (tab) => set({ activeRightTab: tab }),

  openZoneModal: (zoneId) => set({ isZoneModalOpen: true, zoneModalId: zoneId }),

  closeZoneModal: () => set({ isZoneModalOpen: false, zoneModalId: null }),

  setStatusModalOpen: (open) => set({ isStatusModalOpen: open }),

  setSearchQuery: (q) => set({ searchQuery: q }),

  setVoice: (data) => set((state) => ({ ...state, ...data })),

  reset: () => set({ ...initialState, players: new Map() }),
}));
