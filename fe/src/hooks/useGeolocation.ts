'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { getDistance, getMarkerHtml } from '@/utils/mapUtils';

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
  const lastLocationRef = useRef<{ lat: number; lng: number } | null>(null);

  // 플랫폼별 나침반 보정값
  const HEADING_THRESHOLD = 3;
  const IOS_OFFSET = 0;
  const ANDROID_OFFSET = 5;
  // 위치 이동 거리 임계값
  const LOCATION_DISTANCE_THRESHOLD = 2;

  // 1. 나침반 핸들러
  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const iosEvent = event as DeviceOrientationEventiOS;
    let compass = null;
    let offset = 0;

    if (iosEvent.webkitCompassHeading !== undefined && iosEvent.webkitCompassHeading !== null) {
      compass = iosEvent.webkitCompassHeading;
      offset = IOS_OFFSET;
    } else if (event.alpha !== null) {
      compass = 360 - event.alpha;
      offset = ANDROID_OFFSET;
    }

    if (compass !== null) {
      let screenAngle = 0;
      if (typeof window !== 'undefined' && window.screen?.orientation) {
        screenAngle = window.screen.orientation.angle || 0;
      } else if (typeof window.orientation === 'number') {
        screenAngle = window.orientation as number;
      }

      let finalHeading = (compass + screenAngle + offset) % 360;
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

  // 2. 초기화 및 이벤트 등록
  // 2. 초기화 및 이벤트 등록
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

        // [수정] 거리 임계값 체크 로직 추가
        if (lastLocationRef.current) {
          const dist = getDistance(
            lastLocationRef.current.lat,
            lastLocationRef.current.lng,
            lat,
            lng,
          );
          // 이전 위치와 현재 위치 차이가 임계값보다 작으면 업데이트 스킵
          if (dist < LOCATION_DISTANCE_THRESHOLD) {
            return;
          }
        }

        // 유효한 이동으로 판단되면 위치 업데이트 및 ref 갱신
        lastLocationRef.current = { lat, lng };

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

    // [수정 1] window as any로 캐스팅하여 타입 오류 방지
    if ('ondeviceorientationabsolute' in (window as any)) {
      window.addEventListener(
        'deviceorientationabsolute',
        handleOrientation as EventListener,
        true,
      );
    } else {
      const DeviceEvent = DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
      if (typeof DeviceEvent.requestPermission !== 'function') {
        window.addEventListener('deviceorientation', handleOrientation, true);
      }
    }

    return () => {
      navigator.geolocation.clearWatch(watchId);
      // [수정 2] window as any 캐스팅
      if ('ondeviceorientationabsolute' in (window as any)) {
        window.removeEventListener(
          'deviceorientationabsolute',
          handleOrientation as EventListener,
          true,
        );
      } else {
        window.removeEventListener('deviceorientation', handleOrientation, true);
      }
      if (markerRef.current) markerRef.current.setMap(null);
      markerRef.current = null;
    };
  }, [map, setMyLocation, focusOnLoad, handleOrientation]);

  // 3. 마커 업데이트
  useEffect(() => {
    if (markerRef.current && heading !== null) {
      markerRef.current.setIcon({
        content: getMarkerHtml(heading),
        anchor: new naver.maps.Point(20, 20),
      });
    }
  }, [heading]);

  // 4. 버튼 클릭 시 권한 요청 및 이동
  const moveToMyLocation = () => {
    const DeviceEvent = DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;

    if (typeof DeviceEvent.requestPermission === 'function') {
      DeviceEvent.requestPermission()
        .then((response) => {
          if (response === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation, true);
          } else {
            alert('나침반 권한이 필요합니다.');
          }
        })
        .catch(console.error);
    } else {
      // [수정 3] window as any 캐스팅
      if ('ondeviceorientationabsolute' in (window as any)) {
        window.addEventListener(
          'deviceorientationabsolute',
          handleOrientation as EventListener,
          true,
        );
      } else {
        window.addEventListener('deviceorientation', handleOrientation, true);
      }
    }

    if (myLocation && map) {
      map.morph(new naver.maps.LatLng(myLocation.lat, myLocation.lng), 18);
    } else {
      alert('위치 정보를 불러오는 중입니다.');
    }
  };

  return { myLocation, moveToMyLocation };
}
