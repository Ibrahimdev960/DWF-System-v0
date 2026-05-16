import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'

export default function NotificationsLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>
}
