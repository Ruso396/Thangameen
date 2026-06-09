import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, buildUrl, setAuthToken, type ApiResponse } from '@/src/services/apiClient';

export async function adminLogin(body: {
  email: string;
  password: string;
}): Promise<ApiResponse> {
  const res = await apiRequest(API_ENDPOINTS.admin.login, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  const token = (res.data as { token?: string })?.token;
  if (token) {
    setAuthToken(token);
  }
  return res;
}

export async function getAdminDashboard(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.admin.dashboard);
}

export async function updateGoldRates(
  rates: { carat: string; price_per_gram: string }[]
): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.admin.updateGoldRate, {
    method: 'POST',
    body: JSON.stringify({ rates }),
  });
}

export async function updateSilverRate(pricePerGram: string): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.admin.updateSilverRate, {
    method: 'POST',
    body: JSON.stringify({ price_per_gram: pricePerGram }),
  });
}

export async function getAdminUsers(limit = 50, offset = 0): Promise<ApiResponse> {
  return apiRequest(buildUrl(API_ENDPOINTS.admin.users, { limit, offset }));
}

export async function updateUserStatus(userId: number, status: string): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.admin.users, {
    method: 'PATCH',
    body: JSON.stringify({ user_id: userId, status }),
  });
}

export async function getAdminTransactions(limit = 100, offset = 0): Promise<ApiResponse> {
  return apiRequest(buildUrl(API_ENDPOINTS.admin.transactions, { limit, offset }));
}

export async function getAdminReports(period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<ApiResponse> {
  return apiRequest(buildUrl(API_ENDPOINTS.admin.reports, { period }));
}

export async function sendAdminNotification(body: {
  title: string;
  message: string;
  type?: string;
}): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.admin.notifications, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getExportTransactionsUrl(): string {
  return API_ENDPOINTS.admin.exportTransactions;
}

export async function getAdminRateHistory(limit = 15): Promise<ApiResponse> {
  return apiRequest(buildUrl(API_ENDPOINTS.admin.rateHistory, { limit }));
}

export async function getAdminUserTransactions(
  userId: number,
  limit = 50
): Promise<ApiResponse> {
  return apiRequest(buildUrl(API_ENDPOINTS.admin.userTransactions, { user_id: userId, limit }));
}
