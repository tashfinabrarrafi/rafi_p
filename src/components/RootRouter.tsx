'use client';

import {useCallback, useEffect, useState} from 'react';
import AdminDashboard from '../admin/AdminDashboard';
import PortfolioApp from './PortfolioApp';

function isHashAdminRoute(hash: string): boolean {
  const normalizedHash = (hash.replace(/\/+$/, '') || '').toLowerCase();
  return normalizedHash === '#/admin' || normalizedHash === '#/login';
}

export default function RootRouter() {
  const [hash, setHash] = useState('');

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('popstate', syncHash);
    };
  }, []);

  const navigateHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setHash('');
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  if (isHashAdminRoute(hash)) {
    return <AdminDashboard onBackToSite={navigateHome} />;
  }

  return <PortfolioApp />;
}
