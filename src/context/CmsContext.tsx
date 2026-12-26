'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type {CmsData} from '../data/cmsTypes';
import {DEFAULT_CMS_DATA, mergeWithDefaultCms} from '../data/defaultCmsData';

interface CmsContextValue {
  cms: CmsData;
  isLoaded: boolean;
  setCms: (next: CmsData) => void;
  refreshCms: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue>({
  cms: DEFAULT_CMS_DATA,
  isLoaded: false,
  setCms: () => {},
  refreshCms: async () => {},
});

export function CmsProvider({children}: {children: ReactNode}) {
  const [cms, setCmsState] = useState<CmsData>(DEFAULT_CMS_DATA);
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshCms = useCallback(async () => {
    try {
      const res = await fetch('/api/cms', {cache: 'no-store'});
      if (!res.ok) return;
      const json = (await res.json()) as {data?: unknown};
      if (json && json.data) {
        setCmsState(mergeWithDefaultCms(json.data));
      }
    } catch {
      // Keep default pre-populated data cleanly on offline/network errors
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/cms', {cache: 'no-store'});
        if (!res.ok) return;
        const json = (await res.json()) as {data?: unknown};
        if (!cancelled && json && json.data) {
          setCmsState(mergeWithDefaultCms(json.data));
        }
      } catch {
        // Keep default pre-populated data cleanly on offline/network errors
      } finally {
        if (!cancelled) {
          setIsLoaded(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setCms = useCallback((next: CmsData) => {
    setCmsState(mergeWithDefaultCms(next));
  }, []);

  return (
    <CmsContext.Provider value={{cms, isLoaded, setCms, refreshCms}}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  return useContext(CmsContext);
}
