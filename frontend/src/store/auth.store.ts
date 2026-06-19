import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/lib/api-client';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member' | 'guest';
  profile?: {
    headline: string;
    department: string;
    bio: string;
    timezone: string;
  };
  avatar?: {
    color: string;
    skinTone: string;
    hairColor: string;
    outfit: string;
  };
  status?: {
    statusType: string;
    text: string;
    emoji: string;
    color: string;
  };
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isInitialized: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  updateUser: (updates: Partial<AuthUser>) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isInitialized: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/login`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password }),
            },
          );
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Login failed');

          apiClient.setToken(data.accessToken);
          set({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/register`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, email, password }),
            },
          );
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Registration failed');

          apiClient.setToken(data.accessToken);
          set({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: async () => {
        const { refreshToken, accessToken } = get();
        try {
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/logout`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ refreshToken }),
          });
        } catch {}

        apiClient.setToken(null);
        set({ user: null, accessToken: null, refreshToken: null });
      },

      refreshAuth: async () => {
        const { refreshToken } = get();
        if (!refreshToken) throw new Error('No refresh token');

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/refresh`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          },
        );

        if (!res.ok) {
          set({ user: null, accessToken: null, refreshToken: null });
          throw new Error('Session expired');
        }

        const data = await res.json();
        apiClient.setToken(data.accessToken);
        set({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
      },

      updateUser: (updates) => {
        const { user } = get();
        if (user) set({ user: { ...user, ...updates } });
      },

      initialize: async () => {
        const { accessToken, refreshToken, refreshAuth } = get();
        if (!accessToken && !refreshToken) {
          set({ isInitialized: true });
          return;
        }

        apiClient.setToken(accessToken);

        try {
          // Verify token by calling /me
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/me`,
            {
              headers: { Authorization: `Bearer ${accessToken}` },
            },
          );

          if (res.ok) {
            const data = await res.json();
            set({ user: data.user, isInitialized: true });
          } else if (refreshToken) {
            await refreshAuth();
            set({ isInitialized: true });
          } else {
            set({ user: null, accessToken: null, refreshToken: null, isInitialized: true });
          }
        } catch {
          set({ user: null, accessToken: null, refreshToken: null, isInitialized: true });
        }
      },
    }),
    {
      name: 'pixelhq-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    },
  ),
);
