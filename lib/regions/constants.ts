export type DwfRegion = {
  id: string
  slug: string
  nameEn: string
  nameUr: string
}

export const DWF_REGIONS: DwfRegion[] = [
  { id: '11111111-1111-1111-1111-111111111111', slug: 'rawalpindi', nameEn: 'Rawalpindi', nameUr: 'راولپنڈی' },
  { id: '22222222-2222-2222-2222-222222222222', slug: 'mansehra', nameEn: 'Mansehra', nameUr: 'مانسہرہ' },
  { id: '33333333-3333-3333-3333-333333333333', slug: 'karachi', nameEn: 'Karachi', nameUr: 'کراچی' },
  { id: '44444444-4444-4444-4444-444444444444', slug: 'desal', nameEn: 'Desal', nameUr: 'دیسال' },
  { id: '55555555-5555-5555-5555-555555555555', slug: 'abbottabad', nameEn: 'Abbottabad', nameUr: 'ایبٹ آباد' },
]

export const REGION_BY_SLUG = Object.fromEntries(
  DWF_REGIONS.map(r => [r.slug, r])
) as Record<string, DwfRegion>

export const REGION_BY_ID = Object.fromEntries(
  DWF_REGIONS.map(r => [r.id, r])
) as Record<string, DwfRegion>

export const REGION_SELECT_OPTIONS = [
  { value: '', label: 'Select region' },
  ...DWF_REGIONS.map(r => ({ value: r.id, label: r.nameEn })),
]

export function getRegionDashboardHref(regionId: string | null | undefined): string | null {
  if (!regionId) return null
  const region = REGION_BY_ID[regionId]
  return region ? `/${region.slug}` : null
}
