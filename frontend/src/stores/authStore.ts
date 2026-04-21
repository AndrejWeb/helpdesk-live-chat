import { create } from 'zustand';
import type { AuthState, User } from '../types';
import apiClient from '../api/client';
import { connectSocket, disconnectSocket } from '../api/socket';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    const res = await apiClient.post('/auth/login', { email, password });
    const { token, user } = res.data;
    connectSocket();
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  register: async (name: string, email: string, password: string) => {
    const res = await apiClient.post('/auth/register', { name, email, password });
    const { token, user } = res.data;
    connectSocket();
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    void apiClient.post('/auth/logout').catch(() => undefined);
    disconnectSocket();
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  loadUser: async () => {
    try {
      const res = await apiClient.get('/auth/me');
      connectSocket();
      set({ user: res.data, token: null, isAuthenticated: true, isLoading: false });
    } catch {
      disconnectSocket();
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
