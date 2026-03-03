import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://172.16.93.121:3000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to every request
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('session_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.Cookie = `next-auth.session-token=${token}`;
  }
  return config;
});

// Handle 401 (unauthorized) responses
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('session_token');
    }
    return Promise.reject(error);
  }
);

export default api;

// ==================== Auth API ====================

export const authAPI = {
  login: async (email: string, password: string) => {
    const csrfRes = await api.get('/auth/csrf');
    const csrfToken = csrfRes.data.csrfToken;

    const res = await api.post('/auth/callback/credentials', {
      email,
      password,
      csrfToken,
      redirect: false,
    });
    return res.data;
  },

  register: async (email: string, password: string, name: string) => {
    const res = await api.post('/auth/register', { email, password, name });
    return res.data;
  },

  getSession: async () => {
    const res = await api.get('/auth/session');
    return res.data;
  },

  // Send verification code to email
  sendVerificationCode: async (email: string) => {
    const res = await api.post('/auth/verify-email', { email });
    return res.data;
  },

  // Verify the code
  verifyEmail: async (email: string, code: string) => {
    const res = await api.put('/auth/verify-email', { email, code });
    return res.data;
  },

  // Request password reset (sends code to email)
  requestPasswordReset: async (email: string) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  // Reset password with code
  resetPassword: async (email: string, code: string, newPassword: string) => {
    const res = await api.put('/auth/forgot-password', { email, code, newPassword });
    return res.data;
  },
};

// ==================== Expenses API ====================

export const expensesAPI = {
  getAll: async (params?: { category?: string; startDate?: string; endDate?: string; page?: number }) => {
    const res = await api.get('/expenses', { params });
    return res.data;
  },
  create: async (data: { amount: number; category: string; description?: string; date?: string }) => {
    const res = await api.post('/expenses', data);
    return res.data;
  },
  update: async (id: string, data: any) => {
    const res = await api.patch(`/expenses/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/expenses/${id}`);
    return res.data;
  },
};

// ==================== Income API ====================

export const incomeAPI = {
  getAll: async (params?: { category?: string; startDate?: string; endDate?: string }) => {
    const res = await api.get('/income', { params });
    return res.data;
  },
  create: async (data: { amount: number; category: string; source?: string; description?: string }) => {
    const res = await api.post('/income', data);
    return res.data;
  },
  update: async (id: string, data: any) => {
    const res = await api.patch(`/income/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/income/${id}`);
    return res.data;
  },
};

// ==================== Savings API ====================

export const savingsAPI = {
  getAll: async (type?: string) => {
    const res = await api.get('/savings', { params: type ? { type } : {} });
    return res.data;
  },
  create: async (data: { name: string; type: string; goalAmount: number; targetDate?: string }) => {
    const res = await api.post('/savings', data);
    return res.data;
  },
  deposit: async (savingsId: string, data: { amount: number; note?: string }) => {
    const res = await api.post(`/savings/${savingsId}/deposit`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/savings/${id}`);
    return res.data;
  },
};

// ==================== Budget API ====================

export const budgetAPI = {
  getAll: async (month?: number, year?: number) => {
    const res = await api.get('/budgets', { params: { month, year } });
    return res.data;
  },
  create: async (data: { category: string; amount: number; month: number; year: number }) => {
    const res = await api.post('/budgets', data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/budgets/${id}`);
    return res.data;
  },
};

// ==================== Subscription API ====================

export const subscriptionAPI = {
  get: async () => {
    const res = await api.get('/subscription');
    return res.data;
  },
  subscribe: async (tier: string, paymentMethod: string, phoneNumber?: string) => {
    const res = await api.post('/subscription', { tier, paymentMethod, phoneNumber });
    return res.data;
  },
  cancel: async () => {
    const res = await api.patch('/subscription', { action: 'cancel' });
    return res.data;
  },
  resume: async () => {
    const res = await api.patch('/subscription', { action: 'resume' });
    return res.data;
  },
  toggleAutoRenew: async () => {
    const res = await api.patch('/subscription', { action: 'toggleAutoRenew' });
    return res.data;
  },
  payWithMpesa: async (tier: string, phoneNumber: string) => {
    const res = await api.post('/mpesa/pay', { tier, phoneNumber });
    return res.data;
  },
};

// ==================== Dashboard API ====================

export const dashboardAPI = {
  getStats: async () => {
    const res = await api.get('/dashboard');
    return res.data;
  },
};

// ==================== Transactions API ====================

export const transactionsAPI = {
  getAll: async (params?: { type?: string; startDate?: string; endDate?: string }) => {
    const res = await api.get('/transactions', { params });
    return res.data;
  },
};
