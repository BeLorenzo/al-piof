import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { Location } from '../types/weather.types';

const FOREGROUND_SYNC_THROTTLE_MS = 60000;

export function useForegroundSync(
  getCurrentLocation: (options?: { silent?: boolean }) => Promise<Location | null>,
  refetch: () => unknown
) {
  const lastForegroundRefresh = useRef<number>(0);

  useEffect(() => {
    const handleForegroundSync = async () => {
      const now = Date.now();
      if (now - lastForegroundRefresh.current < FOREGROUND_SYNC_THROTTLE_MS) {
        return;
      }
      lastForegroundRefresh.current = now;

      const currentLoc = useAppStore.getState().selectedLocation;
      if (currentLoc.isCurrentLocation) {
        await getCurrentLocation({ silent: true });
        const afterLoc = useAppStore.getState().selectedLocation;
        const locChanged =
          afterLoc.latitude !== currentLoc.latitude ||
          afterLoc.longitude !== currentLoc.longitude;
        if (!locChanged) {
          refetch();
        }
      } else {
        refetch();
      }
    };

    handleForegroundSync();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleForegroundSync();
      }
    };
    const onFocus = () => {
      handleForegroundSync();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
    };
  }, [getCurrentLocation, refetch]);
}
