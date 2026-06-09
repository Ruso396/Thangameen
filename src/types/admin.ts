export type AdminOrder = {
  id: number;
  user_id: number;
  user_name: string;
  user_mobile?: string;
  user_email?: string;
  type: 'gold' | 'silver';
  amount: string;
  rate: string;
  grams: string;
  carat?: string | null;
  status?: string;
  created_at: string;
};

export type AdminCustomer = {
  id: number;
  name: string;
  mobile: string;
  email: string;
  gold_grams: string;
  silver_grams: string;
  total_invested: string;
  status: string;
  created_at: string;
};

export type AdminDashboardData = {
  total_users?: number;
  total_transactions?: number;
  today_gold_sold_grams?: string;
  today_silver_sold_grams?: string;
  today_gold_rates?: { carat: string; price_per_gram: string; created_at?: string }[];
  today_silver_rate?: { price_per_gram: string; created_at?: string };
  today_purchases?: { count?: number; amount?: string };
  recent_orders?: AdminOrder[];
};

export type RateHistoryEntry = {
  previous_rate: string;
  new_rate: string;
  created_at: string;
};
