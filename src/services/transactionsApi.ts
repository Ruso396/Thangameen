import { API_ENDPOINTS } from '@/src/config/api';
import { apiRequest, buildUrl, type ApiResponse } from '@/src/services/apiClient';

export type TransactionRecord = {
  id: number;
  type: 'gold' | 'silver';
  amount: string;
  rate: string;
  grams: string;
  carat: string | null;
  status?: string;
  created_at: string;
};

export async function getAllTransactions(limit = 50): Promise<ApiResponse<{ transactions: TransactionRecord[] }>> {
  return apiRequest(buildUrl(API_ENDPOINTS.wallet.transactions, { limit }));
}
