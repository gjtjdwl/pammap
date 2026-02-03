import { useMapStore } from '@/store/useMapStore';
import { useMemo } from 'react';
import { X, ChevronLeft } from 'lucide-react';

export default function MapSideListBar() {
  const {
    selectedPlace,
    setSelectedPlace,
    selectedCategory, // store에 추가 필요
    setSelectedCategory,
    facilities, // 전체 시설 데이터
  } = useMapStore();

  // (1) 현재 선택된 카테고리에 해당하는 시설만 필터링
  const filteredList = useMemo(() => {
    if (!selectedCategory) return [];
    return facilities.filter((f) => f.category === selectedCategory);
  }, [selectedCategory, facilities]);

  // (2) 사이드바 표시 조건: 장소가 선택됐거나 OR 카테고리가 선택됐거나
  const isVisible = selectedPlace !== null || selectedCategory !== null;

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
                onClick={() => setSelectedPlace(null)} // 뒤로가기 (리스트로 복귀)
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
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow transition flex items-center justify-center gap-2">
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
