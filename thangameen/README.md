# ThangaMeen Backend API

Core PHP + MySQL backend for the **Digital Gold & Silver Investment Platform**.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Core PHP 8+ (no framework) |
| Database | MySQL 8+ |
| Auth | JWT (HS256) |
| Frontend | React Native Expo TypeScript |

## Folder Structure

```
thangameen/
├── api/
│   ├── auth/
│   │   ├── register.php
│   │   ├── login.php
│   │   └── forgot_password.php
│   ├── gold/
│   │   ├── get_rates.php
│   │   ├── buy_gold.php
│   │   ├── gold_history.php
│   │   └── calculate.php
│   ├── silver/
│   │   ├── get_rate.php
│   │   ├── buy_silver.php
│   │   ├── silver_history.php
│   │   └── calculate.php
│   ├── wallet/
│   │   ├── portfolio.php
│   │   └── wallet.php
│   ├── user/
│   │   ├── profile.php
│   │   ├── notifications.php
│   │   └── kyc.php
│   └── admin/
│       ├── admin_login.php
│       ├── update_gold_rate.php
│       ├── update_silver_rate.php
│       ├── dashboard.php
│       ├── users.php
│       ├── transactions.php
│       ├── reports.php
│       ├── notifications.php
│       └── export_transactions.php
├── config/
│   ├── app.php
│   └── database.php
├── database/
│   └── schema.sql
├── includes/
│   ├── bootstrap.php
│   ├── Database.php
│   ├── Response.php
│   ├── JWT.php
│   ├── Auth.php
│   ├── RateService.php
│   ├── PurchaseService.php
│   ├── PortfolioService.php
│   ├── AdminService.php
│   └── helpers.php
├── middleware/
│   ├── cors.php
│   ├── auth_user.php
│   └── auth_admin.php
├── scripts/
│   └── setup_admin.php
├── uploads/
├── index.php
└── README.md
```

## Setup

### 1. Database

```bash
mysql -u root -p < database/schema.sql
```

### 2. Environment

Copy `.env.example` to `.env` and configure MySQL + JWT secret.

For Apache/XAMPP, set env vars in vhost or use `putenv` loader in `config/database.php`.

### 3. Admin Password

```bash
php scripts/setup_admin.php admin@thangameen.com Admin@123
```

### 4. Apache

Point document root to project or access:

`http://localhost/thangameen/api/auth/login.php`

Enable `mod_rewrite` and PHP 8+ with PDO MySQL.

## Authentication Flow

### User Registration

`POST /api/auth/register.php`

```json
{
  "name": "John Doe",
  "mobile": "9876543210",
  "email": "john@example.com",
  "password": "SecurePass123",
  "referral_code": "TM1A2B3"
}
```

Returns JWT + user object.

### User Login

`POST /api/auth/login.php`

```json
{
  "identifier": "9876543210",
  "password": "SecurePass123"
}
```

Header for protected routes:

```
Authorization: Bearer <token>
```

### Forgot Password (OTP)

**Request OTP**

`POST /api/auth/forgot_password.php`

```json
{ "identifier": "9876543210" }
```

**Reset**

```json
{
  "action": "reset",
  "identifier": "9876543210",
  "otp": "123456",
  "password": "NewSecurePass123"
}
```

In development (`APP_DEBUG=true`), OTP is returned in `debug_otp`.

### Admin Login

`POST /api/admin/admin_login.php`

```json
{
  "email": "admin@thangameen.com",
  "password": "Admin@123"
}
```

## Purchase Logic (High Precision)

All grams stored as `DECIMAL(18,8)` — **never rounded in database**.

```
grams = amount / rate_per_gram
```

Example:

- Gold rate: `14500` / gram  
- Invest: `₹100`  
- Grams: `0.00689655`  

Total holdings = sum of all purchase grams (updated atomically on each buy).

## API Reference

### Gold

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/gold/get_rates.php` | GET | No | Latest 18/22/24 carat rates |
| `/api/gold/buy_gold.php` | POST | User | Buy gold |
| `/api/gold/gold_history.php` | GET | User | Gold transactions |
| `/api/gold/calculate.php` | POST | No | Gold calculator |

**Buy Gold**

```json
{
  "amount": "100",
  "carat": "22"
}
```

### Silver

| Endpoint | Method | Auth |
|----------|--------|------|
| `/api/silver/get_rate.php` | GET | No |
| `/api/silver/buy_silver.php` | POST | User |
| `/api/silver/silver_history.php` | GET | User |
| `/api/silver/calculate.php` | POST | No |

### Wallet & Portfolio

| Endpoint | Method | Auth |
|----------|--------|------|
| `/api/wallet/portfolio.php` | GET | User |
| `/api/wallet/wallet.php` | GET | User |

**Portfolio calculations:**

```
gold_value   = gold_grams × current_gold_rate
silver_value = silver_grams × current_silver_rate
current_value = gold_value + silver_value
profit_loss = current_value - total_invested
```

### Admin

| Endpoint | Method | Auth |
|----------|--------|------|
| `/api/admin/dashboard.php` | GET | Admin |
| `/api/admin/update_gold_rate.php` | POST | Admin |
| `/api/admin/update_silver_rate.php` | POST | Admin |
| `/api/admin/users.php` | GET/PATCH | Admin |
| `/api/admin/transactions.php` | GET | Admin |
| `/api/admin/reports.php` | GET | Admin |
| `/api/admin/notifications.php` | POST | Admin |
| `/api/admin/export_transactions.php` | GET | Admin (CSV) |

**Update Gold Rates**

```json
{
  "rates": [
    { "carat": "22", "price_per_gram": "14500" },
    { "carat": "24", "price_per_gram": "15225" },
    { "carat": "18", "price_per_gram": "11895" }
  ]
}
```

**Update Silver Rate**

```json
{ "price_per_gram": "120" }
```

## Database Tables

- `users` — accounts, holdings, total invested
- `admins` — admin users (super_admin / staff_admin)
- `gold_rates` — historical gold prices per carat
- `silver_rates` — historical silver prices
- `transactions` — all gold/silver purchases
- `otp_tokens` — password reset OTP
- `notifications` / `user_notifications`
- `kyc_documents` — Aadhaar/PAN uploads
- `referrals` — referral program
- `platform_settings` — app configuration

## Response Format

```json
{
  "success": true,
  "message": "Success",
  "data": { }
}
```

## React Native Integration

```typescript
const API_BASE = 'http://YOUR_IP/thangameen';

const login = async (mobile: string, password: string) => {
  const res = await fetch(`${API_BASE}/api/auth/login.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: mobile, password }),
  });
  return res.json();
};
```

Use device LAN IP for physical devices (not `localhost`).

## Future Ready

- Payment gateways: Razorpay, PhonePe, Cashfree (integrate before `PurchaseService::recordPurchase`)
- KYC admin approval endpoints
- Excel export via PhpSpreadsheet
- Push notifications (FCM)

## Security Notes

- Change `JWT_SECRET` in production
- Use HTTPS only
- Set `APP_DEBUG=false` in production
- Integrate real SMS provider for OTP (Twilio/MSG91)
- Validate file uploads for KYC
