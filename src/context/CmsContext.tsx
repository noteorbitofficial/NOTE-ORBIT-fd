import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { PREVIEW_CMS_SETTINGS } from '../data/previewCms';
import { cmsService } from '../services/cmsService';
import type { CmsSettings } from '../types';

interface CmsContextValue {
  settings: CmsSettings;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<CmsSettings>(PREVIEW_CMS_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await cmsService.loadSettings();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load website settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <CmsContext.Provider value={{ settings, loading, error, refreshSettings: load }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
