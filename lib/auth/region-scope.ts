import type { Role } from '@/lib/supabase/types'
import { getRegionDashboardHref } from '@/lib/regions/constants'

export type RegionScope = {
  /** True for regional_naib with a region assigned */
  isScoped: boolean
  regionId: string | null
  regionName: string | null
  dashboardPath: string | null
}

type MemberLike = {
  role: Role
  region_id: string | null
  regions?: { name_en: string; name_ur: string } | null
}

export function getRegionScope(member: MemberLike): RegionScope {
  if (member.role !== 'regional_naib' || !member.region_id) {
    return {
      isScoped: false,
      regionId: null,
      regionName: null,
      dashboardPath: null,
    }
  }

  return {
    isScoped: true,
    regionId: member.region_id,
    regionName: member.regions?.name_en ?? null,
    dashboardPath: getRegionDashboardHref(member.region_id),
  }
}

export function assertRegionAccess(
  scope: RegionScope,
  resourceRegionId: string | null | undefined
): boolean {
  if (!scope.isScoped) return true
  if (!resourceRegionId) return false
  return resourceRegionId === scope.regionId
}
