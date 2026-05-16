import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'

export default function FundsLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>
}
