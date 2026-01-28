import { useState, useEffect, useRef } from 'react';
import { useMapStore } from '@/store/useMapStore';

// 1. 내 위치 좌표 타입 정의
interface LocationType {
  lat: number;
  lng: number;
}

export default function useGeolocation(map: naver.maps.Map | null) {
  // 2. 내 위치 상태 (좌표)
  const [myLocation, setMyLocation] = useState<LocationType | null>(null);

  // 3. 마커 인스턴스를 저장할 Ref (상태로 관리하면 리렌더링이 너무 잦아짐)
  const markerRef = useRef<naver.maps.Marker | null>(null);

  useEffect(() => {
    // 4. 지도가 없거나 브라우저가 위치 기능을 지원하지 않으면 중단
    if (!map || !navigator.geolocation) return;

    // 5. 내 위치 마커 생성 (최초 1회만 생성하고 숨겨둠)
    const marker = new naver.maps.Marker({
      map: map,
      position: new naver.maps.LatLng(37.5665, 126.978), // 초기값은 아무데나
      visible: false, // 처음엔 위치를 모르니 숨김
    });

    markerRef.current = marker;

    // 6. 위치 추적 시작 (watchPosition)
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const newPos = new naver.maps.LatLng(lat, lng);
        // 7. 상태 업데이트 및 마커 이동
        setMyLocation({ lat, lng });
        marker.setPosition(newPos);
        marker.setVisible(true); // 이제 위치를 찾았으니 보여줌

        map.panTo(newPos, { duration: 300, easing: 'linear' });
      },
      (err) => {
        // 에러 로그
        console.warn('위치 수신 실패 (재시도 중...):', err.message);
      },
      {
        enableHighAccuracy: true, // 폰에서는 true가 좋지만, PC 테스트 중엔 false로 해도 됩니다.
        maximumAge: 0, // 캐시된 위치를 쓰지 않음
        timeout: 10000, // 타임아웃 시간
      },
    );

    // 8. 클린업 함수 (컴포넌트가 사라질 때 실행)
    return () => {
      navigator.geolocation.clearWatch(watchId); // 위치 추적 중단
      marker.setMap(null); // 지도에서 마커 제거
    };
  }, [map]); // map이 로드되면 실행됨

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
