import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'

/** Single shell for all main tabs — layout persists across Home, Campaigns, Cases, etc. */
export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>
}
