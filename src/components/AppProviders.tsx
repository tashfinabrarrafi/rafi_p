'use client';

import type {ReactNode} from 'react';
import ErrorBoundary from './ErrorBoundary';
import {CmsProvider} from '../context/CmsContext';

export default function AppProviders({children}: {children: ReactNode}) {
  return (
    <ErrorBoundary>
      <CmsProvider>{children}</CmsProvider>
    </ErrorBoundary>
  );
}
