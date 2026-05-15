import type { Role } from '@/lib/supabase/types'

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

type Permission =
  | 'funds:read_summary'
  | 'funds:read_all'
  | 'funds:add_donation'
  | 'funds:approve_disburse'
  | 'cases:read'
  | 'cases:write'
  | 'cases:read_names'
  | 'distributions:log'
  | 'members:read'
  | 'tasks:assign'
  | 'tasks:complete'
  | 'blood_donors:read'
  | 'blood_donors:write'
  | 'users:manage'
  | 'roles:assign'
  | 'reports:full'
  | 'campaigns:write'

const PERMISSION_MAP: Record<Permission, Role[]> = {
  'funds:read_summary':     ['ameer', 'finance_secretary', 'regional_naib'],
  'funds:read_all':         ['ameer', 'finance_secretary'],
  'funds:add_donation':     ['ameer', 'finance_secretary'],
  'funds:approve_disburse': ['ameer', 'finance_secretary'],
  'cases:read':             ['ameer', 'finance_secretary', 'field_coordinator', 'regional_naib'],
  'cases:write':            ['ameer', 'field_coordinator', 'regional_naib'],
  'cases:read_names':       ['ameer', 'field_coordinator'],
  'distributions:log':      ['ameer', 'field_coordinator', 'regional_naib'],
  'members:read':           ['ameer', 'finance_secretary', 'regional_naib', 'committee_member', 'field_coordinator', 'medical_volunteer'],
  'tasks:assign':           ['ameer', 'regional_naib', 'finance_secretary'],
  'tasks:complete':         ['ameer', 'regional_naib', 'committee_member', 'field_coordinator', 'medical_volunteer'],
  'blood_donors:read':      ['ameer', 'finance_secretary', 'field_coordinator', 'medical_volunteer', 'committee_member', 'regional_naib'],
  'blood_donors:write':     ['ameer', 'medical_volunteer'],
  'users:manage':           ['ameer'],
  'roles:assign':           ['ameer'],
  'reports:full':           ['ameer', 'finance_secretary'],
  'campaigns:write':        ['ameer', 'finance_secretary'],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return PERMISSION_MAP[permission]?.includes(role) ?? false
}

export function canAccessCases(role: Role): boolean {
  return hasPermission(role, 'cases:read')
}

export function canSeeBeneficiaryNames(role: Role): boolean {
  return hasPermission(role, 'cases:read_names')
}
