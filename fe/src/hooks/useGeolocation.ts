import { useState, useEffect, useRef } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { getMarkerHtml } from '@/utils/mapUtils';

// 1. 내 위치 좌표 타입 정의

export default function useGeolocation(map: naver.maps.Map | null) {
  // 2. 내 위치 상태 (좌표)
  const { myLocation, setMyLocation } = useMapStore();
  const [heading, setHeading] = useState<number | null>(null); // 나침반 각도

  // 3. 마커 인스턴스를 저장할 Ref (상태로 관리하면 리렌더링이 너무 잦아짐)
  const markerRef = useRef<naver.maps.Marker | null>(null);

  useEffect(() => {
    if (!map || !navigator.geolocation) return;

    // 1. 마커 생성 (초기엔 숨김)
    const marker = new naver.maps.Marker({
      map: map,
      position: new naver.maps.LatLng(37.5665, 126.978),
      visible: false,
      zIndex: 2000, // 시설물보다 위에 표시
      icon: {
        content: getMarkerHtml(null),
        anchor: new naver.maps.Point(20, 20), // HTML 크기의 절반 (중심점)
      },
    });
    markerRef.current = marker;

    // 2. 위치 추적 (GPS)
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const newPos = new naver.maps.LatLng(lat, lng);

        setMyLocation({ lat, lng });
        marker.setPosition(newPos);
        marker.setVisible(true);

        // 이동 중이라 GPS에서 방향을 주면 그것을 우선 사용
        if (position.coords.heading !== null && !isNaN(position.coords.heading)) {
          setHeading(position.coords.heading);
        }
      },
      (err) => console.warn('GPS Error:', err),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
    );

    // 3. 나침반 추적 (DeviceOrientation)
    const handleOrientation = (event: DeviceOrientationEvent) => {
      // iOS 13+ 등에서 권한이 없으면 event가 null일 수 있음
      if (!event.alpha) return;

      // 모바일 브라우저마다 alpha값 기준이 다를 수 있어 보정이 필요할 수 있음 (일반적으로 alpha는 북쪽 기준 0~360)
      // 안드로이드는 webkitCompassHeading, iOS는 alpha 사용 등 차이가 있음
      let compass = event.alpha;

      // iOS(Webkit) 대응
      if ((event as any).webkitCompassHeading) {
        compass = (event as any).webkitCompassHeading;
      } else {
        // 일반적인 경우: 360 - alpha (회전 방향 맞춤)
        compass = 360 - event.alpha;
      }

      setHeading(compass);
    };

    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      marker.setMap(null);
    };
  }, [map]);

  // heading이나 위치가 바뀌면 마커 아이콘 업데이트
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setIcon({
        content: getMarkerHtml(heading),
        anchor: new naver.maps.Point(20, 20),
      });
    }
  }, [heading]); // heading이 변할 때마다 아이콘 회전

  // 9. 내 위치로 지도 중심 이동시키는 함수
  const moveToMyLocation = () => {
    if (myLocation && map) {
      map.morph(new naver.maps.LatLng(myLocation.lat, myLocation.lng), 18); // 부드럽게 이동 (zoom 16)
    } else {
      alert('현재 위치를 찾을 수 없습니다.');
    }
  };

  return { myLocation, moveToMyLocation };
}
