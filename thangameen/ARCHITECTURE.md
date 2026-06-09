# ThangaMeen — System Architecture

## Overview

```
┌─────────────────────┐         HTTPS/JSON          ┌─────────────────────┐
│  React Native Expo  │ ◄──────────────────────────►│   Core PHP API      │
│  (TypeScript)       │      JWT Bearer Token       │   /thangameen/api   │
└─────────────────────┘                             └──────────┬──────────┘
                                                               │
                                                               ▼
                                                    ┌─────────────────────┐
                                                    │      MySQL          │
                                                    │   thangameen DB     │
                                                    └─────────────────────┘
```

## User Journey

1. **Register** → JWT issued  
2. **View rates** → `get_rates.php` / `get_rate.php`  
3. **Calculator** → preview grams before purchase  
4. **Buy Gold/Silver** → transaction + holdings updated  
5. **Portfolio/Wallet** → current value & P/L from live rates  
6. **History** → per-metal transaction lists  

## Admin Journey

1. **Login** → admin JWT (8h TTL)  
2. **Dashboard** → KPIs  
3. **Update rates** → new rows in rate tables (history preserved)  
4. **Manage users** → suspend/activate  
5. **Reports** → daily/weekly/monthly aggregates  
6. **Notifications** → broadcast to all users  
7. **Export** → CSV download  

## Holdings Model

Holdings are **cumulative** on `users` table:

```
users.gold_grams   += purchase_grams   (each buy)
users.silver_grams += purchase_grams
users.total_invested += amount
```

`transactions` table is immutable audit log.

Rate changes do **not** alter past gram allocations — only affects current value calculation.

## Decimal Precision

| Field | Type | Notes |
|-------|------|-------|
| grams | DECIMAL(18,8) | Store full precision |
| amount | DECIMAL(18,8) | INR invested |
| rate | DECIMAL(18,8) | Per gram at purchase time |

PHP uses `bcdiv`, `bcmul`, `bcadd` for calculations.

UI should round display only (e.g. 4–6 decimals).

## Role-Based Access

| Role | Access |
|------|--------|
| user JWT | Buy, wallet, profile, KYC upload |
| staff_admin | Admin APIs |
| super_admin | Same + future restricted settings |

Token payload:

```json
{ "sub": 1, "type": "user|admin", "role": "super_admin", "exp": 1234567890 }
```

## Drawer Menu (Frontend — planned)

Hamburger opens drawer with routes mapped to screens:

- Home → `HomeScreen`
- Portfolio → `PortfolioScreen`
- Buy Gold / Buy Silver → purchase flows
- Transactions → history
- Wallet → `wallet.php` data
- Calculators → `calculate.php` endpoints
- Profile / Settings / Logout

Theme: `#8B1E2D`, `#F4C430`, white cards.

## Payment Gateway (Future)

Insert payment verification **before** `PurchaseService::recordPurchase()`:

```
Client → Razorpay/PhonePe → Webhook → PHP verifies → recordPurchase()
```

Do not credit gold/silver until payment confirmed.
