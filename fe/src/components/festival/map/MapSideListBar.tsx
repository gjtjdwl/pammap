import { useMapStore } from '@/store/useMapStore';
import { useMemo } from 'react';
import { X, ChevronLeft } from 'lucide-react';
import { getRoute } from '@/api/tmapApi';

export default function MapSideListBar() {
  const {
    selectedPlace,
    setSelectedPlace,
    selectedCategory, // store에 추가 필요
    setSelectedCategory,
    facilities, // 전체 시설 데이터
    myLocation,
    setRoutePath,
  } = useMapStore();

  // (1) 현재 선택된 카테고리에 해당하는 시설만 필터링
  const filteredList = useMemo(() => {
    if (!selectedCategory) return [];
    return facilities.filter((f) => f.category === selectedCategory);
  }, [selectedCategory, facilities]);

  // (2) 사이드바 표시 조건: 장소가 선택됐거나 OR 카테고리가 선택됐거나
  const isVisible = selectedPlace !== null || selectedCategory !== null;
  const handleFindRoute = async () => {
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
  };
  return (
    <div
      className={`
        absolute z-[1000] bg-white shadow-2xl transition-transform duration-300 ease-in-out
        bottom-0 left-0 w-full rounded-t-2xl
        ${isVisible ? 'translate-y-0' : 'translate-y-full'} 
        ${isVisible ? 'h-auto max-h-[50%] md:h-full' : 'h-0'} 
        md:top-0 md:left-0 md:w-80 md:rounded-none md:rounded-r-xl
        ${isVisible ? 'md:translate-x-0' : 'md:-translate-x-full'}
      `}
    >
      {/* CASE A: 상세 정보 (selectedPlace가 있을 때) */}
      {selectedPlace ? (
        <div className="flex flex-col h-full p-4">
          <div className="p-5 overflow-y-auto flex-1">
            <div className="flex justify-between items-center mb-2">
              <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                {selectedPlace.category}
              </span>
              <button
                onClick={() => {
                  setSelectedPlace(null);
                  setRoutePath(null);
                }} // 뒤로가기 (리스트로 복귀)
                className="text-sm text-gray-500 hover:text-black flex items-center"
              >
                ← 목록으로 돌아가기
              </button>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">{selectedPlace.name}</h2>
            <p className="text-gray-500 text-sm mb-4">{selectedPlace.content}</p>

            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-6 text-center mr-2">🕒</span>
                <span>
                  운영시간:{' '}
                  {!selectedPlace.startTime && !selectedPlace.endTime
                    ? '상시운영'
                    : `${selectedPlace.startTime} ~ ${selectedPlace.endTime}`}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-100 bg-white shrink-0">
            <button
              onClick={handleFindRoute}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow transition flex items-center justify-center gap-2"
            >
              <span>🚀</span> 길찾기 시작
            </button>
          </div>
        </div>
      ) : selectedCategory ? (
        /* CASE B: 리스트 보기 (selectedCategory만 있을 때) */
        <div className="flex flex-col h-full p-4">
          <div className="p-5 overflow-y-auto flex-1">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h2 className="font-bold text-lg">
                {/* 카테고리 이름 찾기 로직 필요 */}
                {selectedCategory} 목록 ({filteredList.length}곳)
              </h2>
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-gray-500 hover:text-black transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
              {filteredList.map((place, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedPlace(place)} // 클릭 시 상세정보로 이동
                  className="p-3 border rounded-lg hover:bg-blue-50 cursor-pointer shadow-sm transition"
                >
                  <div className="font-bold text-gray-800">{place.name}</div>
                  <div className="text-xs text-gray-500 mt-1">{place.content}</div>
                </div>
              ))}

              {filteredList.length === 0 && (
                <div className="text-center text-gray-400 py-10">해당하는 시설이 없습니다.</div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <span></span>
      )}
    </div>
  );
}
function getPedestrianRoute(arg0: {
  startX: any; // TMAP은 경도(X) 먼저
  startY: any; // 위도(Y) 나중
  endX: any;
  endY: any;
  startName: string;
  endName: any;
}) {
  throw new Error('Function not implemented.');
}

function setRoutePath(path: naver.maps.LatLng[]) {
  throw new Error('Function not implemented.');
}
