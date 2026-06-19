'use client';

import { useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth.store';
import { useOfficeStore } from '@/store/office.store';
import { WS_SERVER_EVENTS, WS_CLIENT_EVENTS } from '@shared/types';
import type { PlayerPresence, ChatMessage, Notification } from '@shared/types';
import { generateMainOfficeMap } from '@shared/constants';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
const DEFAULT_ROOM_ID = 'main-office';

let socketSingleton: Socket | null = null;
let listenersAttached = false;
let hasJoinedRoom = false;
let activeAccessToken: string | null = null;

function getOrCreateSocket(accessToken: string): Socket {
  if (socketSingleton && activeAccessToken !== accessToken) {
    socketSingleton.disconnect();
    socketSingleton = null;
    listenersAttached = false;
    hasJoinedRoom = false;
  }

  if (!socketSingleton) {
    activeAccessToken = accessToken;
    socketSingleton = io(WS_URL, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 10000,
      autoConnect: false,
    });
  }

  return socketSingleton;
}

function joinRoomIfNeeded(socket: Socket): void {
  if (hasJoinedRoom) return;
  hasJoinedRoom = true;
  socket.emit(WS_CLIENT_EVENTS.JOIN_ROOM, { roomId: DEFAULT_ROOM_ID });
}

function attachSocketListeners(socket: Socket): void {
  if (listenersAttached) return;
  listenersAttached = true;

  const mapConfig = generateMainOfficeMap();

  socket.on(WS_SERVER_EVENTS.ROOM_STATE, (data: any) => {
    const { user } = useAuthStore.getState();
    const store = useOfficeStore.getState();
    if (!user) return;

    store.setRoomData({
      roomId: data.room?.id || DEFAULT_ROOM_ID,
      roomName: data.room?.name || 'Main Office',
      mapConfig: data.room?.mapConfig || mapConfig,
      zones: data.room?.zones || [],
    });

    if (data.myPresence) {
      store.setMyPresence(data.myPresence);
    }

    const players: PlayerPresence[] = data.players || [];
    store.setPlayers(players.filter((p) => p.userId !== user.id));

    if (data.messages) store.setMessages(data.messages);
    if (data.announcements) store.setAnnouncements(data.announcements);
  });

  socket.on(WS_SERVER_EVENTS.PLAYER_JOINED, ({ player }: { player: PlayerPresence }) => {
    const { user } = useAuthStore.getState();
    if (user && player.userId !== user.id) {
      useOfficeStore.getState().addPlayer(player);
    }
  });

  socket.on(WS_SERVER_EVENTS.PLAYER_LEFT, ({ userId }: { userId: string }) => {
    useOfficeStore.getState().removePlayer(userId);
  });

  socket.on(
    WS_SERVER_EVENTS.PLAYER_MOVED,
    (data: {
      userId: string;
      position: { x: number; y: number };
      direction: string;
      isMoving: boolean;
      zoneId: string | null;
    }) => {
      const { user } = useAuthStore.getState();
      if (user && data.userId !== user.id) {
        useOfficeStore.getState().updatePlayerPosition(data.userId, {
          position: data.position,
          direction: data.direction as PlayerPresence['direction'],
          isMoving: data.isMoving,
          zoneId: data.zoneId,
        });
      }
    },
  );

  socket.on(WS_SERVER_EVENTS.STATUS_UPDATED, ({ userId, status }: { userId: string; status: any }) => {
    useOfficeStore.getState().updatePlayerStatus(userId, status);
  });

  socket.on(WS_SERVER_EVENTS.MESSAGE_RECEIVED, ({ message }: { message: ChatMessage }) => {
    useOfficeStore.getState().addMessage(message);
  });

  socket.on(WS_SERVER_EVENTS.NEARBY_USERS, ({ nearbyUsers }: { nearbyUsers: PlayerPresence[] }) => {
    useOfficeStore.getState().setNearbyUsers(nearbyUsers);
  });

  socket.on(WS_SERVER_EVENTS.NOTIFICATION_RECEIVED, (notif: Notification) => {
    useOfficeStore.getState().addNotification(notif);
  });

  socket.on(WS_SERVER_EVENTS.SPEAKING_STARTED, ({ userId }: { userId: string }) => {
    useOfficeStore.getState().updatePlayerPosition(userId, { isSpeaking: true });
  });

  socket.on(WS_SERVER_EVENTS.SPEAKING_STOPPED, ({ userId }: { userId: string }) => {
    useOfficeStore.getState().updatePlayerPosition(userId, { isSpeaking: false });
  });

  socket.on(WS_SERVER_EVENTS.WAVE_RECEIVED, ({ fromName, fromUserId }: { fromName: string; fromUserId: string }) => {
    const { user } = useAuthStore.getState();
    if (!user) return;
    useOfficeStore.getState().addNotification({
      id: Date.now().toString(),
      userId: user.id,
      type: 'mention',
      title: 'Wave!',
      body: `${fromName} waved at you 👋`,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  });

  socket.on(WS_SERVER_EVENTS.ROOM_ANNOUNCEMENT, (data: any) => {
    const { user } = useAuthStore.getState();
    if (!user) return;
    useOfficeStore.getState().addNotification({
      id: Date.now().toString(),
      userId: user.id,
      type: 'announcement',
      title: data.title || 'Announcement',
      body: data.content || '',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  });

  socket.on(WS_SERVER_EVENTS.ERROR, ({ message }: { message: string }) => {
    console.error('Socket error:', message);
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
    hasJoinedRoom = false;
    joinRoomIfNeeded(socket);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
    hasJoinedRoom = false;
  });
}

function ensureSocketConnected(accessToken: string): Socket {
  const socket = getOrCreateSocket(accessToken);
  attachSocketListeners(socket);

  if (!socket.connected) {
    socket.connect();
  } else if (!hasJoinedRoom) {
    joinRoomIfNeeded(socket);
  }

  return socket;
}

export function useSocket() {
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken || !user) return;
    ensureSocketConnected(accessToken);
  }, [accessToken, user]);

  const emit = useCallback((event: string, data?: unknown) => {
    if (!activeAccessToken) return;
    const socket = getOrCreateSocket(activeAccessToken);
    if (socket.connected) {
      socket.emit(event, data);
    } else {
      socket.once('connect', () => socket.emit(event, data));
      if (!socket.active) socket.connect();
    }
  }, []);

  const sendMove = useCallback(
    (position: { x: number; y: number }, direction: string, isMoving: boolean) => {
      emit(WS_CLIENT_EVENTS.MOVE_PLAYER, { position, direction, isMoving });
    },
    [emit],
  );

  const sendMessage = useCallback(
    (content: string, zoneId?: string) => {
      emit(WS_CLIENT_EVENTS.SEND_MESSAGE, {
        roomId: DEFAULT_ROOM_ID,
        content,
        zoneId,
        type: 'text',
      });
    },
    [emit],
  );

  const updateStatus = useCallback(
    (status: any) => {
      emit(WS_CLIENT_EVENTS.UPDATE_STATUS, { status });
    },
    [emit],
  );

  const waveAt = useCallback(
    (targetUserId: string) => {
      emit(WS_CLIENT_EVENTS.WAVE_AT, { targetUserId });
    },
    [emit],
  );

  const startSpeaking = useCallback(() => emit(WS_CLIENT_EVENTS.SPEAKING_START), [emit]);
  const stopSpeaking = useCallback(() => emit(WS_CLIENT_EVENTS.SPEAKING_STOP), [emit]);
  const pingPresence = useCallback(() => emit(WS_CLIENT_EVENTS.PING_PRESENCE), [emit]);

  return {
    emit,
    sendMove,
    sendMessage,
    updateStatus,
    waveAt,
    startSpeaking,
    stopSpeaking,
    pingPresence,
  };
}

export function disconnectSocket() {
  if (socketSingleton) {
    socketSingleton.disconnect();
    socketSingleton = null;
  }
  listenersAttached = false;
  hasJoinedRoom = false;
  activeAccessToken = null;
}
