'use client';

import {useRouter} from 'next/navigation';
import {useCallback} from 'react';
import AdminDashboard from '../admin/AdminDashboard';

export default function AdminPortal() {
  const router = useRouter();

  const handleBackToSite = useCallback(() => {
    router.push('/');
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [router]);

  return <AdminDashboard onBackToSite={handleBackToSite} />;
}
