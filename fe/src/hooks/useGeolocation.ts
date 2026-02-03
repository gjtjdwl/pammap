'use client';

import { useState, useEffect, useRef } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { getMarkerHtml } from '@/utils/mapUtils';

// iOS 전용 속성을 위한 인터페이스 확장
interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  requestPermission?: () => Promise<'granted' | 'denied'>;
}
interface UseGeolocationProps {
  map: naver.maps.Map | null;
  focusOnLoad?: boolean; // [추가] true면 위치 찾자마자지도를 거기로 이동시킴
}
export default function useGeolocation({ map, focusOnLoad = false }: UseGeolocationProps) {
  const { myLocation, setMyLocation } = useMapStore();
  const [heading, setHeading] = useState<number | null>(null);
  const markerRef = useRef<naver.maps.Marker | null>(null);
  const hasMovedRef = useRef(false);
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

    // 2. 위치 추적 시작
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng, heading: motionHeading } = position.coords;
        const newPos = new naver.maps.LatLng(lat, lng);

        setMyLocation({ lat, lng });
        marker.setPosition(newPos);
        marker.setVisible(true);

        if (motionHeading !== null && !isNaN(motionHeading)) {
          setHeading(motionHeading);
        }
        // focusOnLoad가 true이고, 아직 이동한 적이 없다면 내 위치로 이동
        if (focusOnLoad && !hasMovedRef.current) {
          map.morph(newPos, 500); // 부드럽게 이동
          hasMovedRef.current = true; // 이동 완료 플래그
        }
      },
      (err) => console.warn('GPS 권한이 거부되었거나 오류가 발생했습니다:', err),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
    );

    // 3. 방향(나침반) 추적
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const iosEvent = event as DeviceOrientationEventiOS;

      // iOS webkitCompassHeading 우선 사용, 없으면 alpha 사용
      const compass = iosEvent.webkitCompassHeading ?? (event.alpha ? 360 - event.alpha : null);

      if (compass !== null) {
        setHeading(compass);
      }
    };

    // iOS 13+ 권한 요청 처리 (필요 시)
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

  // 방향 변경 시 마커 업데이트
  useEffect(() => {
    if (markerRef.current) {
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
