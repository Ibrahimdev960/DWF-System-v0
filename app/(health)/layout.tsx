import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'

export default function HealthLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>
}
