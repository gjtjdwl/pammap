// src/hooks/useGeolocationPermission.ts
import { useState, useEffect } from 'react';

type PermissionState = 'loading' | 'prompt' | 'granted' | 'denied';

export default function useGeolocationPermission() {
  const [permission, setPermission] = useState<PermissionState>('loading');

  useEffect(() => {
    // 1. 브라우저가 Permissions API를 지원하는지 확인
    if (!navigator.permissions || !navigator.permissions.query) {
      // 지원하지 않는 구형 브라우저는 'prompt'로 가정 (일단 요청해보기 위함)
      setPermission('prompt');
      return;
    }

    // 2. 권한 상태 조회
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((result) => {
        // 초기 상태 설정
        setPermission(result.state as PermissionState);

        // 3. 상태 변경 감지 (예: 설정에서 갑자기 끄거나 켰을 때)
        result.onchange = () => {
          setPermission(result.state as PermissionState);
        };
      })
      .catch(() => {
        // 에러 발생 시(일부 브라우저 호환성) 일단 'prompt'로 처리
        setPermission('prompt');
      });
  }, []);

  return permission;
}
