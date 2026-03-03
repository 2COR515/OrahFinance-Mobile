import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../api/client';

interface User {
  id: string;
  email: string;
  name: string | null;
  role?: string;
  emailVerified?: boolean;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; requiresVerification?: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  sendVerificationCode: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmail: (email: string, code: string) => Promise<{ success: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true });
      const result = await authAPI.login(email, password);
      if (result?.user && result?.sessionToken) {
        await SecureStore.setItemAsync('session_token', result.sessionToken);
        set({ user: result.user, isAuthenticated: true, isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: 'Invalid response from server' };
    } catch (error: any) {
      set({ isLoading: false });
      const msg = error.response?.data?.error || 'Invalid email or password';
      return { success: false, error: msg };
    }
  },

  register: async (email: string, password: string, name: string) => {
    try {
      set({ isLoading: true });
      const result = await authAPI.register(email, password, name);
      set({ isLoading: false });
      return {
        success: true,
        requiresVerification: result.requiresVerification || false,
      };
    } catch (error: any) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.error || 'Registration failed' };
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('session_token');
    set({ user: null, isAuthenticated: false });
  },

  checkSession: async () => {
    try {
      const token = await SecureStore.getItemAsync('session_token');
      if (!token) {
        set({ isLoading: false, isAuthenticated: false });
        return;
      }
      const session = await authAPI.getSession();
      if (session?.user) {
        set({ user: session.user, isAuthenticated: true, isLoading: false });
      } else {
        await SecureStore.deleteItemAsync('session_token');
        set({ isLoading: false, isAuthenticated: false });
      }
    } catch {
      await SecureStore.deleteItemAsync('session_token');
      set({ isLoading: false, isAuthenticated: false });
    }
  },

  sendVerificationCode: async (email: string) => {
    try {
      await authAPI.sendVerificationCode(email);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.error || 'Failed to send code' };
    }
  },

  verifyEmail: async (email: string, code: string) => {
    try {
      await authAPI.verifyEmail(email, code);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.error || 'Verification failed' };
    }
  },

  requestPasswordReset: async (email: string) => {
    try {
      await authAPI.requestPasswordReset(email);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.error || 'Failed to send reset code' };
    }
  },

  resetPassword: async (email: string, code: string, newPassword: string) => {
    try {
      await authAPI.resetPassword(email, code, newPassword);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.error || 'Password reset failed' };
    }
  },
}));
