import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, buildUrl, type ApiResponse } from '@/src/services/apiClient';

export async function getGoldRates(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.gold.getRates);
}

export async function getLatestGoldRate(carat = '24'): Promise<ApiResponse> {
  return apiRequest(`${API_ENDPOINTS.gold.latestRate}?carat=${carat}`);
}

export async function buyGold(body: {
  amount: string;
  carat?: string;
}): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.gold.buy, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getGoldHistory(limit = 50, offset = 0): Promise<ApiResponse> {
  return apiRequest(
    buildUrl(API_ENDPOINTS.gold.history, { limit, offset })
  );
}

export async function calculateGold(body: {
  amount: string;
  carat?: string;
}): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.gold.calculate, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
