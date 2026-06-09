import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, type ApiResponse } from '@/src/services/apiClient';

export async function getProfile(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.user.profile);
}

export async function getUserNotifications(): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.user.notifications);
}

export async function submitKyc(formData: FormData): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.user.kyc, {
    method: 'POST',
    body: formData,
  });
}
