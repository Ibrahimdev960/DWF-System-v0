# Dildar Welfare Foundation — Management System

> دلدار ویلفیئر فاؤنڈیشن — بفیضان نظر بابا دلدار

A production-grade, mobile-first welfare foundation management system built with Next.js 14 and Supabase.

## Quick Start

### 1. Install
```bash
npm install
```

### 2. Run database migrations
Go to Supabase Dashboard → SQL Editor and run in order:
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_policies.sql`
- `supabase/migrations/003_seed_data.sql`

### 3. First admin setup
After migrations, sign in with your phone. Then in Supabase Dashboard → Table Editor → members:
- Set `is_approved` = true
- Set `role` = ameer

### 4. Run
```bash
npm run dev
```

## Roles
| Role | Permissions |
|------|-------------|
| ameer | Full access, approve members |
| finance_secretary | Donations, receipts, reports |
| field_coordinator | Cases, distributions |
| committee_member | View campaigns, tasks |
| medical_volunteer | Blood donors |
| regional_naib | Own region management |

## Key routes
- `/` — Dashboard
- `/campaigns` — Campaigns
- `/cases` — Beneficiary cases (private)
- `/members` — Member directory
- `/members/tasks` — Task board
- `/blood-donors` — Blood donor registry
- `/admin/users` — User approval (ameer only)
- `/admin/reports` — Full reports

## Deploy
```bash
npx vercel --prod
```

> خدمت خلق — Service to Humanity
