import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'

export default function MembersLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>
}
