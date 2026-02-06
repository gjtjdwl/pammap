'use client';

import { useState, useEffect, useRef } from 'react';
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
  const lastHeadingRef = useRef<number | null>(null); // 이전 각도 저장용

  // 부드러운 회전을 위한 임계값 (이 값보다 적게 변하면 무시)
  const HEADING_THRESHOLD = 3;

  useEffect(() => {
    if (!map || typeof window === 'undefined' || !navigator.geolocation) return;

    // 1. 내 위치 마커 생성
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

    // 2. 위치 추적 시작 (GPS)
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        // const { heading: motionHeading } = position.coords; // [수정] GPS 헤딩 사용 중지

        const newPos = new naver.maps.LatLng(lat, lng);

        setMyLocation({ lat, lng });
        marker.setPosition(newPos);
        marker.setVisible(true);

        // focusOnLoad가 true이고, 아직 이동한 적이 없다면 내 위치로 이동
        if (focusOnLoad && !hasMovedRef.current) {
          map.morph(newPos, 500);
          hasMovedRef.current = true;
        }
      },
      (err) => console.warn('GPS 권한이 거부되었거나 오류가 발생했습니다:', err),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
    );

    // 3. 방향(나침반) 추적 핸들러
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const iosEvent = event as DeviceOrientationEventiOS;

      // iOS webkitCompassHeading 우선 사용, 없으면 alpha 사용
      let compass = iosEvent.webkitCompassHeading ?? (event.alpha ? 360 - event.alpha : null);

      if (compass !== null) {
        // 노이즈 필터링 로직 추가
        if (lastHeadingRef.current !== null) {
          const diff = Math.abs(compass - lastHeadingRef.current);

          // 360도 경계 처리 (예: 359도 -> 1도로 갈 때 차이는 358도지만 실제로는 2도 움직임)
          // 작은 변화(HEADING_THRESHOLD 미만)는 무시하여 떨림 방지
          if (diff < HEADING_THRESHOLD || diff > 360 - HEADING_THRESHOLD) {
            return;
          }
        }

        // 유효한 변화일 때만 업데이트
        lastHeadingRef.current = compass;
        setHeading(compass);
      }
    };

    // iOS 13+ 권한 요청 처리
    const DeviceEvent = DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
    if (typeof DeviceEvent.requestPermission === 'function') {
      DeviceEvent.requestPermission().then((response) => {
        if (response === 'granted') {
          window.addEventListener('deviceorientation', handleOrientation, true);
        }
      });
    } else {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      if (markerRef.current) markerRef.current.setMap(null);
      markerRef.current = null;
    };
  }, [map, setMyLocation, focusOnLoad]);

  // 방향 변경 시 마커 업데이트 (useEffect 분리 유지)
  useEffect(() => {
    if (markerRef.current && heading !== null) {
      // getMarkerHtml 내부의 CSS transition이 작동하려면
      // DOM이 완전히 교체되는 것보다 스타일만 바뀌는 게 좋지만,
      // Naver Maps API 특성상 setIcon 호출이 불가피하므로
      // 위에서 적용한 Threshold(임계값)로 호출 빈도를 줄이는 것이 핵심입니다.

      markerRef.current.setIcon({
        content: getMarkerHtml(heading),
        anchor: new naver.maps.Point(20, 20),
      });
    }
  }, [heading]);

  const moveToMyLocation = () => {
    if (myLocation && map) {
      map.morph(new naver.maps.LatLng(myLocation.lat, myLocation.lng), 18);
    } else {
      alert('현재 위치 정보를 가져오는 중입니다. 잠시만 기다려주세요.');
    }
  };

  return { myLocation, moveToMyLocation };
}
