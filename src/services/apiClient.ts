import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_BASE_URL } from '@/src/config/api';
import { STORAGE_KEYS } from '@/src/constants/storage';

export type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
};

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function resolveAuthToken(): Promise<string | null> {
  if (authToken) {
    return authToken;
  }

  const stored = await AsyncStorage.getItem(STORAGE_KEYS.token);
  if (stored) {
    authToken = stored;
    return stored;
  }

  return null;
}

const REQUEST_TIMEOUT_MS = 30_000;

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = await resolveAuthToken();

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
    // Fallback when Apache strips Authorization (common on XAMPP)
    headers['X-Auth-Token'] = token;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out. Check your network and server URL.');
    }
    throw new Error(
      error instanceof Error ? error.message : 'Network request failed'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let json: ApiResponse<T>;
  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error(`Invalid response from server (${response.status})`);
  }

  if (!response.ok || !json.success) {
    throw new Error(json.message || `Request failed (${response.status})`);
  }

  return json;
}

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;

  if (!params || Object.keys(params).length === 0) {
    return url;
  }

  const search = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  );

  return `${url}?${search.toString()}`;
}
