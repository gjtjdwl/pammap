'use client';

import { useEffect, useState } from 'react';

export type GeoPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export default function useGeolocationPermission() {
  const [permission, setPermission] = useState<GeoPermissionState>('prompt');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator?.permissions) {
      setPermission('unsupported');
      setLoading(false);
      return;
    }

    navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        setPermission(status.state);

        // 권한 변경 감지
        status.onchange = () => {
          setPermission(status.state);
        };
      })
      .finally(() => setLoading(false));
  }, []);

  return { permission, loading };
}
