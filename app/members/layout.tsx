import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'

export default function MembersSectionLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>
}
