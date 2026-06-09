export const API_BASE_URL = 'http://192.168.1.17/thangameen';

export const API_ENDPOINTS = {
  auth: {
    register: `${API_BASE_URL}/api/auth/register.php`,
    login: `${API_BASE_URL}/api/auth/login.php`,
    forgotPassword: `${API_BASE_URL}/api/auth/forgot_password.php`,
  },
  gold: {
    getRates: `${API_BASE_URL}/api/gold/get_rates.php`,
    latestRate: `${API_BASE_URL}/api/gold/latest_rate.php`,
    buy: `${API_BASE_URL}/api/gold/buy_gold.php`,
    history: `${API_BASE_URL}/api/gold/gold_history.php`,
    calculate: `${API_BASE_URL}/api/gold/calculate.php`,
  },
  silver: {
    getRate: `${API_BASE_URL}/api/silver/get_rate.php`,
    latestRate: `${API_BASE_URL}/api/silver/latest_rate.php`,
    buy: `${API_BASE_URL}/api/silver/buy_silver.php`,
    history: `${API_BASE_URL}/api/silver/silver_history.php`,
    calculate: `${API_BASE_URL}/api/silver/calculate.php`,
  },
  wallet: {
    portfolio: `${API_BASE_URL}/api/wallet/portfolio.php`,
    wallet: `${API_BASE_URL}/api/wallet/wallet.php`,
    transactions: `${API_BASE_URL}/api/wallet/transactions.php`,
  },
  user: {
    profile: `${API_BASE_URL}/api/user/profile.php`,
    notifications: `${API_BASE_URL}/api/user/notifications.php`,
    kyc: `${API_BASE_URL}/api/user/kyc.php`,
  },
  admin: {
    login: `${API_BASE_URL}/api/admin/admin_login.php`,
    dashboard: `${API_BASE_URL}/api/admin/dashboard.php`,
    updateGoldRate: `${API_BASE_URL}/api/admin/update_gold_rate.php`,
    updateSilverRate: `${API_BASE_URL}/api/admin/update_silver_rate.php`,
    users: `${API_BASE_URL}/api/admin/users.php`,
    transactions: `${API_BASE_URL}/api/admin/transactions.php`,
    reports: `${API_BASE_URL}/api/admin/reports.php`,
    notifications: `${API_BASE_URL}/api/admin/notifications.php`,
    exportTransactions: `${API_BASE_URL}/api/admin/export_transactions.php`,
    rateHistory: `${API_BASE_URL}/api/admin/rate_history.php`,
    userTransactions: `${API_BASE_URL}/api/admin/user_transactions.php`,
  },
} as const;
