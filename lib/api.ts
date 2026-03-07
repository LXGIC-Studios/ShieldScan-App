import axios from 'axios';
import { supabase } from './supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Attach auth token to every request
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// --- Dashboard ---
export const getDashboardStats = () => api.get('/api/v1/dashboard/stats');
export const getVulnerabilityTrends = () => api.get('/api/v1/dashboard/trends');

// --- Sites ---
export const getSites = (params?: { page?: number; limit?: number; search?: string }) =>
  api.get('/api/v1/sites', { params });
export const getSite = (id: string) => api.get(`/api/v1/sites/${id}`);
export const createSite = (data: { url: string; name: string; description?: string }) =>
  api.post('/api/v1/sites', data);
export const updateSite = (id: string, data: Record<string, unknown>) =>
  api.patch(`/api/v1/sites/${id}`, data);
export const deleteSite = (id: string) => api.delete(`/api/v1/sites/${id}`);
export const verifySite = (id: string) => api.post(`/api/v1/sites/${id}/verify`);

// --- Scans ---
export const triggerScan = (siteId: string, type = 'full') =>
  api.post('/api/v1/scans', { site_id: siteId, type });
export const getScanHistory = (siteId: string, params?: { page?: number; limit?: number }) =>
  api.get(`/api/v1/sites/${siteId}/scans`, { params });
export const getScanResult = (scanId: string) => api.get(`/api/v1/scans/${scanId}`);

// --- Alerts ---
export const getAlerts = (params?: Record<string, unknown>) =>
  api.get('/api/v1/alerts', { params });
export const getAlert = (id: string) => api.get(`/api/v1/alerts/${id}`);
export const updateAlert = (id: string, data: Record<string, unknown>) =>
  api.patch(`/api/v1/alerts/${id}`, data);
export const dismissAlert = (id: string) =>
  api.patch(`/api/v1/alerts/${id}`, { status: 'dismissed' });
export const getSiteAlerts = (siteId: string, params?: Record<string, unknown>) =>
  api.get(`/api/v1/sites/${siteId}/alerts`, { params });

// --- Tech Stack ---
export const getSiteTech = (siteId: string) =>
  api.get(`/api/v1/sites/${siteId}/tech`);

// --- Reports ---
export const getReports = () => api.get('/api/v1/reports');
export const generateReport = (siteId: string, format = 'pdf') =>
  api.post('/api/v1/reports', { site_id: siteId, format });

// --- Notification Channels ---
export const getNotificationChannels = () => api.get('/api/v1/notification-channels');
export const createNotificationChannel = (data: Record<string, unknown>) =>
  api.post('/api/v1/notification-channels', data);
export const deleteNotificationChannel = (id: string) =>
  api.delete(`/api/v1/notification-channels/${id}`);
export const testNotificationChannel = (id: string) =>
  api.post(`/api/v1/notification-channels/${id}/test`);
export const toggleNotificationChannel = (id: string, isActive: boolean) =>
  api.patch(`/api/v1/notification-channels/${id}`, { is_active: isActive });

// --- User Profile ---
export const getUserProfile = () => api.get('/api/v1/user/profile');
export const updateUserProfile = (data: Record<string, unknown>) =>
  api.patch('/api/v1/user/profile', data);
export const updateNotificationPrefs = (data: Record<string, unknown>) =>
  api.patch('/api/v1/user/notification-preferences', data);

// --- Team ---
export const getTeam = () => api.get('/api/v1/team');
export const inviteTeamMember = (data: { email: string; role: string }) =>
  api.post('/api/v1/team/invite', data);
export const removeTeamMember = (memberId: string) =>
  api.delete(`/api/v1/team/members/${memberId}`);

// --- API Keys ---
export const getApiKeys = () => api.get('/api/v1/api-keys');
export const createApiKey = (data: { name: string; permissions: string[] }) =>
  api.post('/api/v1/api-keys', data);
export const deleteApiKey = (id: string) => api.delete(`/api/v1/api-keys/${id}`);

// --- Billing ---
export const getBilling = () => api.get('/api/v1/billing');
export const createCheckout = (plan: string) =>
  api.post('/api/v1/billing/checkout', { plan });
export const getBillingPortal = () => api.post('/api/v1/billing/portal');

export default api;
