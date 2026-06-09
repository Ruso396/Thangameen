import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, type ApiResponse } from '@/src/services/apiClient';

export async function getPortfolio(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.wallet.portfolio);
}

export async function getWallet(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.wallet.wallet);
}
