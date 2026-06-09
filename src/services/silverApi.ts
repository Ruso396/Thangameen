import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, buildUrl, type ApiResponse } from '@/src/services/apiClient';

export async function getSilverRate(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.silver.getRate);
}

export async function getLatestSilverRate(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.silver.latestRate);
}

export async function buySilver(body: { amount: string }): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.silver.buy, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getSilverHistory(limit = 50, offset = 0): Promise<ApiResponse> {
  return apiRequest(
    buildUrl(API_ENDPOINTS.silver.history, { limit, offset })
  );
}

export async function calculateSilver(body: { amount: string }): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.silver.calculate, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
