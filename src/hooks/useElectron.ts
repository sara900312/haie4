import { useEffect, useState } from 'react';
import type { ElectronAPI } from '@/types/electron';

export const useElectron = (): ElectronAPI | null => {
  const [electronAPI, setElectronAPI] = useState<ElectronAPI | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.electronAPI) {
      setElectronAPI(window.electronAPI);
    }
  }, []);

  return electronAPI;
};

export const isElectronApp = (): boolean => {
  return typeof window !== 'undefined' && !!window.electronAPI;
};

/**
 * Hook to get app metadata
 */
export const useAppMetadata = () => {
  const electron = useElectron();
  const [appVersion, setAppVersion] = useState<string>('');
  const [appName, setAppName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetadata = async () => {
      if (!electron) {
        setLoading(false);
        return;
      }

      try {
        const [version, name] = await Promise.all([
          electron.getAppVersion(),
          electron.getAppName(),
        ]);
        setAppVersion(version);
        setAppName(name);
      } catch (error) {
        console.error('Failed to load app metadata:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMetadata();
  }, [electron]);

  return {
    appVersion,
    appName,
    loading,
    isElectron: !!electron,
  };
};
