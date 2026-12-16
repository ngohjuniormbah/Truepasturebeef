import type { Metadata } from 'next';
import { AdminDashboard } from '../../components/admin/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false, noarchive: true },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
