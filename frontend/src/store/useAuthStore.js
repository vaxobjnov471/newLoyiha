import { create } from 'zustand';
import { authService } from '../services/authService';
import { useCarStore } from './useCarStore';

export const useAuthStore = create((set) => ({
  user: authService.getCurrentUser(),

  initSession: async () => {
    const user = await authService.fetchMe();
    set({ user });
    await useCarStore.getState().syncCollections();
    return user;
  },

  login: async (credentials) => {
    const user = await authService.login(credentials);
    set({ user });
    await useCarStore.getState().syncCollections();
    return user;
  },

  register: async (payload) => {
    const user = await authService.register(payload);
    set({ user });
    await useCarStore.getState().syncCollections();
    return user;
  },

  logout: () => {
    authService.logout();
    set({ user: null });
    useCarStore.getState().syncCollections();
  },
}));
