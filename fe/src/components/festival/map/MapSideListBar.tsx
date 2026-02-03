'use client';

import { useMapStore } from '@/store/useMapStore';
import { useMemo, useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Drawer } from 'vaul';
import { getRoute } from '@/api/tmapApi';
import BottomSheet from '@/components/common/BottomSheet';

export default function MapSideListBar() {
  const {
    selectedPlace,
    setSelectedPlace,
    selectedCategory,
    setSelectedCategory,
    facilities,
    myLocation,
    setRoutePath,
  } = useMapStore();

  const [isOpen, setIsOpen] = useState(false);

  // 필터링 로직
  const filteredList = useMemo(() => {
    if (!selectedCategory) return [];
    return facilities.filter((f) => f.category === selectedCategory);
  }, [selectedCategory, facilities]);

  // VAUL 열림/닫힘 상태 관리
  useEffect(() => {
    // 데이터가 있으면 엽니다.
    if (selectedPlace || selectedCategory) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [selectedPlace, selectedCategory]);

  // 닫기 로직 (X 버튼이나 데이터 초기화 시 호출)
  const handleClose = () => {
    setIsOpen(false);
    // 애니메이션 자연스럽게 하기 위해 데이터는 살짝 늦게 비움
    setTimeout(() => {
      setSelectedPlace(null);
      setSelectedCategory(null);
      setRoutePath(null);
    }, 300);
  };

  // 길찾기 로직
  const handleFindRoute = async () => {
    {
      // 1. 예외 처리: 내 위치나 목적지가 없는 경우
      if (!myLocation) {
        alert('현재 위치를 찾을 수 없습니다. GPS를 켜주세요.');
        return;
      }
      if (!selectedPlace) return;

      try {
        // 2. TMAP API 호출 (클라이언트에서 직접 호출 방식)
        const data = await getRoute({
          startX: myLocation.lng, // TMAP은 경도(X) 먼저
          startY: myLocation.lat, // 위도(Y) 나중
          endX: selectedPlace.longitude,
          endY: selectedPlace.latitude,
          startName: '내위치',
          endName: selectedPlace.name,
        });

        // 3. 받아온 데이터를 네이버 지도 좌표 포맷으로 변환
        const path: naver.maps.LatLng[] = [];

        // TMAP 응답 구조 파싱 (LineString 타입의 좌표만 추출)
        data.features.forEach((feature: any) => {
          if (feature.geometry.type === 'LineString') {
            feature.geometry.coordinates.forEach((coord: [number, number]) => {
              // coord[0]: 경도(lng), coord[1]: 위도(lat) -> 네이버는 (lat, lng) 순서
              path.push(new naver.maps.LatLng(coord[1], coord[0]));
            });
          }
        });

        // 4. 스토어에 경로 저장 -> MapItem에서 감지해서 그림
        setRoutePath(path);

        console.log('경로 탐색 성공:', path.length, '개의 점');
      } catch (error) {
        console.error(error);
        alert('길찾기 실패! API 키를 확인하거나 콘솔 로그를 봐주세요.');
      }
    }
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      snapPoints={[0.25, 0.5, 1]}
      initialSnap={0.5}
      title={selectedPlace ? selectedPlace.name : '목록'}
    >
      {/* 컨텐츠 영역 */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 bg-white">
        {/* 닫기 버튼 (dismissible=false일 때는 수동 닫기 버튼이 필수) */}
        <div className="absolute top-3 right-4 z-50">
          <button
            onClick={handleClose}
            className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* CASE A: 상세 정보 */}
        {selectedPlace ? (
          <div className="flex flex-col h-full pt-2">
            {/* 헤더 부분 */}
            <div className="mb-4 pr-10">
              <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded mb-2">
                {selectedPlace.category}
              </span>
              <h2 className="text-2xl font-bold text-gray-900 leading-tight">
                {selectedPlace.name}
              </h2>
            </div>

            {/* 상세 내용 */}
            <div className="space-y-4">
              <p className="text-gray-600 text-sm">{selectedPlace.content}</p>
              <div className="py-4 border-t border-gray-100">
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <span className="w-6 mr-2">🕒</span>
                  <span>09:00 - 18:00</span>
                </div>
              </div>
            </div>

            {/* 하단 고정 버튼 (스냅 포인트가 낮아도 보이게 배치) */}
            <div className="mt-auto pt-4 pb-safe-area-bottom">
              <button
                onClick={handleFindRoute}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition flex items-center justify-center gap-2 active:scale-95"
              >
                <span>🚀</span> 길찾기
              </button>
            </div>
          </div>
        ) : selectedCategory ? (
          /* CASE B: 리스트 보기 */
          <div className="flex flex-col h-full pt-2">
            <div className="mb-4 pr-10">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedCategory}{' '}
                <span className="text-blue-600 font-medium text-lg ml-1">
                  {filteredList.length}
                </span>
              </h2>
            </div>

            <div className="flex-1 space-y-3 pb-safe-area-bottom">
              {filteredList.map((place, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedPlace(place)}
                  className="flex flex-col p-4 border border-gray-100 rounded-xl hover:bg-blue-50/50 active:bg-blue-50 cursor-pointer transition"
                >
                  <div className="font-bold text-gray-900">{place.name}</div>
                  <div className="text-xs text-gray-500 mt-1 line-clamp-1">{place.content}</div>
                </div>
              ))}
              {filteredList.length === 0 && (
                <div className="py-10 text-center text-gray-400">시설이 없습니다.</div>
              )}
            </div>
          </div>
        ) : (
          <span></span>
        )}
      </div>
    </BottomSheet>
  );
}
