'use server'

import { cache } from 'react'
import {
  fetchDashboardData,
  type DashboardData,
  type DashboardTask,
  type DashboardCampaign,
  type DashboardNotification,
} from '@/lib/data/dashboard'
import type { CurrentMember } from '@/modules/auth/actions'

export type {
  DashboardData,
  DashboardTask,
  DashboardCampaign,
  DashboardNotification,
}

export const getDashboardData = cache(
  async (member: CurrentMember): Promise<DashboardData> => fetchDashboardData(member)
)
