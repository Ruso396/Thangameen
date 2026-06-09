import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, setAuthToken, type ApiResponse } from '@/src/services/apiClient';

export type UserRole = 'user' | 'admin';

export type AuthUser = {
  id: number;
  name: string;
  mobile: string;
  email: string;
  referral_code?: string;
  gold_grams?: string;
  silver_grams?: string;
  total_invested?: string;
  member_since?: string;
};

export type AuthAdmin = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export type AuthPayload = {
  token: string;
  token_type: string;
  role: UserRole;
  user?: AuthUser;
  admin?: AuthAdmin;
};

export async function registerAccount(body: {
  name: string;
  mobile?: string;
  email: string;
  password: string;
  role: UserRole;
  referral_code?: string;
}): Promise<ApiResponse<AuthPayload>> {
  const res = await apiRequest<AuthPayload>(API_ENDPOINTS.auth.register, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (res.data?.token) {
    setAuthToken(res.data.token);
  }
  return res;
}

export async function loginAccount(body: {
  identifier: string;
  password: string;
}): Promise<ApiResponse<AuthPayload>> {
  const res = await apiRequest<AuthPayload>(API_ENDPOINTS.auth.login, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (res.data?.token) {
    setAuthToken(res.data.token);
  }
  return res;
}

export const registerUser = registerAccount;
export const loginUser = loginAccount;

export async function requestPasswordReset(identifier: string): Promise<ApiResponse> {
  return apiRequest(API_ENDPOINTS.auth.forgotPassword, {
    method: 'POST',
    body: JSON.stringify({ identifier }),
  });
}
