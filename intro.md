Here are the **roles** the app defines and how they’re meant to work.

## Role list (with labels)

Defined in `lib/auth/roles.ts` as `ROLES`:

| Role (`Role` value) | English label | Urdu label |
|---------------------|---------------|------------|
| `ameer` | Ameer | امیر |
| `finance_secretary` | Finance Secretary | سیکرٹری مالیات |
| `field_coordinator` | Field Coordinator | فیلڈ کوآرڈینیٹر |
| `committee_member` | Committee Member | رکن کمیٹی |
| `medical_volunteer` | Medical Volunteer | طبی رضاکار |
| `regional_naib` | Regional Naib | علاقائی نائب |

New signups get **`committee_member`** when their profile is created (until an ameer changes role / approval in the DB).

## What each role is for (permissions in code)

Permissions live in **`PERMISSION_MAP`** in the same file — summarized:

- **`ameer`** — Widest access: funds (summary + full), donations, disburse approval, cases read/write + beneficiary names, distributions, members read, task assign/complete, blood donors read/write, **`users:manage`** and **`roles:assign`**, full reports, campaigns write. In **`middleware.ts`**, only **`ameer`** may use **`/admin`** routes.

- **`finance_secretary`** — Money side: funds summary + **full** read, add donations, approve disburse, cases **read** (not write), members read, assign tasks, blood donors **read**, full reports with ameer, campaigns write.

- **`field_coordinator`** — Ops / beneficiaries: cases read + write + **read beneficiary names**, log distributions, members read, complete tasks, blood donors read.

- **`committee_member`** — Lighter involvement: members read, complete tasks, blood donors read.

- **`medical_volunteer`** — Health registry: members read, complete tasks, blood donors read + **write**.

- **`regional_naib`** — Regional scope in the permission map: funds **summary** read, cases read/write + distributions log, members read, assign + complete tasks, blood donors read — aligned with “own region” in the README (region enforcement may also rely on RLS/data, not only this map).

```3:73:c:\Users\hp\Downloads\dwf-system\dwf-v0\lib\auth\roles.ts
export const ROLES: Record<Role, { label_en: string; label_ur: string; color: string }> = {
  ameer: {
    label_en: 'Ameer',
    label_ur: 'امیر',
    color: 'bg-purple-100 text-purple-800',
  },
  finance_secretary: {
    label_en: 'Finance Secretary',
    label_ur: 'سیکرٹری مالیات',
    color: 'bg-green-100 text-green-800',
  },
  field_coordinator: {
    label_en: 'Field Coordinator',
    label_ur: 'فیلڈ کوآرڈینیٹر',
    color: 'bg-amber-100 text-amber-800',
  },
  committee_member: {
    label_en: 'Committee Member',
    label_ur: 'رکن کمیٹی',
    color: 'bg-blue-100 text-blue-800',
  },
  medical_volunteer: {
    label_en: 'Medical Volunteer',
    label_ur: 'طبی رضاکار',
    color: 'bg-teal-100 text-teal-800',
  },
  regional_naib: {
    label_en: 'Regional Naib',
    label_ur: 'علاقائی نائب',
    color: 'bg-red-100 text-red-800',
  },
}
// ...
const PERMISSION_MAP: Record<Permission, Role[]> = {
  'funds:read_summary':     ['ameer', 'finance_secretary', 'regional_naib'],
  'funds:read_all':         ['ameer', 'finance_secretary'],
  // ... rest maps permissions → roles
}
```

UI and server actions typically use **`hasPermission(role, ...)`** (and helpers like **`canAccessCases`**) so behavior stays aligned with this matrix.

If you want to go deeper next, we can walk through **where** each permission is checked in pages/actions, or how **Supabase RLS** mirrors these roles in `002_rls_policies.sql`.