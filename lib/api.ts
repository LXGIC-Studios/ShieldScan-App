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

// --- Sites ---
export const getSites = () => api.get('/sites');
export const getSite = (id: string) => api.get(`/sites/${id}`);
export const createSite = (data: { url: string; name: string }) => api.post('/sites', data);
export const deleteSite = (id: string) => api.delete(`/sites/${id}`);

// --- Scans ---
export const triggerScan = (siteId: string) => api.post(`/scans/${siteId}`);
export const getScanHistory = (siteId: string) => api.get(`/scans/${siteId}/history`);
export const getScanResult = (scanId: string) => api.get(`/scans/result/${scanId}`);

// --- Alerts ---
export const getAlerts = (params?: { severity?: string; status?: string }) =>
  api.get('/alerts', { params });
export const getAlert = (id: string) => api.get(`/alerts/${id}`);
export const dismissAlert = (id: string) => api.put(`/alerts/${id}/dismiss`);

// --- Reports ---
export const getReports = () => api.get('/reports');
export const generateReport = (siteId: string, format: string) =>
  api.post('/reports/generate', { siteId, format });

export default api;
