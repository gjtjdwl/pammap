'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { getMarkerHtml } from '@/utils/mapUtils';

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface UseGeolocationProps {
  map: naver.maps.Map | null;
  focusOnLoad?: boolean;
}

export default function useGeolocation({ map, focusOnLoad = false }: UseGeolocationProps) {
  const { myLocation, setMyLocation } = useMapStore();
  const [heading, setHeading] = useState<number | null>(null);

  const markerRef = useRef<naver.maps.Marker | null>(null);
  const hasMovedRef = useRef(false);
  const lastHeadingRef = useRef<number | null>(null);

  // 떨림 방지 임계값 & 90도 보정
  const HEADING_THRESHOLD = 3;
  const COMPASS_OFFSET = 90;

  // 1. 나침반 핸들러를 useCallback으로 분리 (useEffect 밖에서도 쓰기 위해)
  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const iosEvent = event as DeviceOrientationEventiOS;

    let compass = iosEvent.webkitCompassHeading ?? (event.alpha ? 360 - event.alpha : null);

    if (compass !== null) {
      let screenAngle = 0;
      if (typeof window !== 'undefined' && window.screen?.orientation) {
        screenAngle = window.screen.orientation.angle || 0;
      } else if (typeof window.orientation === 'number') {
        screenAngle = window.orientation as number;
      }

      let finalHeading = (compass + screenAngle + COMPASS_OFFSET) % 360;
      if (finalHeading < 0) finalHeading += 360;

      if (lastHeadingRef.current !== null) {
        const diff = Math.abs(finalHeading - lastHeadingRef.current);
        if (diff < HEADING_THRESHOLD || diff > 360 - HEADING_THRESHOLD) {
          return;
        }
      }

      lastHeadingRef.current = finalHeading;
      setHeading(finalHeading);
    }
  }, []);

  // 2. 초기화 및 GPS 추적
  useEffect(() => {
    if (!map || typeof window === 'undefined' || !navigator.geolocation) return;

    if (!markerRef.current) {
      markerRef.current = new naver.maps.Marker({
        map: map,
        position: new naver.maps.LatLng(37.5665, 126.978),
        visible: false,
        zIndex: 2000,
        icon: {
          content: getMarkerHtml(null),
          anchor: new naver.maps.Point(20, 20),
        },
      });
    }

    const marker = markerRef.current;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        const newPos = new naver.maps.LatLng(lat, lng);

        setMyLocation({ lat, lng });
        marker.setPosition(newPos);
        marker.setVisible(true);

        if (focusOnLoad && !hasMovedRef.current) {
          map.morph(newPos, 500);
          hasMovedRef.current = true;
        }
      },
      (err) => console.warn('GPS Error:', err),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
    );

    // [중요] 안드로이드/PC는 즉시 리스너 등록, iOS는 대기
    const DeviceEvent = DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
    // requestPermission이 '없는' 기기(안드로이드, PC)만 자동 등록
    if (typeof DeviceEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      if (markerRef.current) markerRef.current.setMap(null);
      markerRef.current = null;
    };
  }, [map, setMyLocation, focusOnLoad, handleOrientation]);

  // 3. 마커 회전 업데이트
  useEffect(() => {
    if (markerRef.current && heading !== null) {
      markerRef.current.setIcon({
        content: getMarkerHtml(heading),
        anchor: new naver.maps.Point(20, 20),
      });
    }
  }, [heading]);

  // 4. [핵심] 버튼 클릭 시 iOS 권한 요청 함수 실행
  const moveToMyLocation = () => {
    // iOS 권한 요청 로직
    const DeviceEvent = DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
    if (typeof DeviceEvent.requestPermission === 'function') {
      DeviceEvent.requestPermission()
        .then((response) => {
          if (response === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation, true);
            // alert('나침반 권한이 허용되었습니다.'); // 필요 시 주석 해제
          } else {
            alert('나침반 권한이 거부되었습니다. 설정에서 권한을 확인해주세요.');
          }
        })
        .catch(console.error);
    }

    // 지도 이동 로직
    if (myLocation && map) {
      map.morph(new naver.maps.LatLng(myLocation.lat, myLocation.lng), 18);
    } else {
      alert('현재 위치 정보를 가져오는 중입니다. 잠시만 기다려주세요.');
    }
  };

  return { myLocation, moveToMyLocation };
}
