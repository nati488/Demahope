import type { Metadata } from 'next';
import { AdminDashboardClient } from '../../components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'DEMAHOP administrative management console.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
