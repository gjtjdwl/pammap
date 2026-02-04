'use client';

import { useMapStore } from '@/store/useMapStore';
import { getRoute } from '@/api/tmapApi';

export default function PlaceDetail() {
  const { selectedPlace, myLocation, setNavigation } = useMapStore();

  const handleFindRoute = async () => {
    if (!myLocation || !selectedPlace) {
      alert('위치 정보를 확인할 수 없습니다.');
      return;
    }

    try {
      const data = await getRoute({
        startX: myLocation.lng,
        startY: myLocation.lat,
        endX: selectedPlace.longitude,
        endY: selectedPlace.latitude,
        startName: '내위치',
        endName: selectedPlace.name,
      });

      const path: naver.maps.LatLng[] = [];
      data.features.forEach((feature: any) => {
        if (feature.geometry.type === 'LineString') {
          feature.geometry.coordinates.forEach((coord: [number, number]) => {
            path.push(new naver.maps.LatLng(coord[1], coord[0]));
          });
        }
      });

      const totalDistance = data.features[0]?.properties?.totalDistance || 0;
      const totalTime = data.features[0]?.properties?.totalTime || 0;

      setNavigation({ path, totalDistance, totalTime });
    } catch (error) {
      console.error(error);
      alert('길찾기에 실패했습니다.');
    }
  };

  if (!selectedPlace) return null;

  return (
    <div className="flex flex-col h-full pt-2">
      <div className="mb-4 pr-10">
        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded mb-2">
          {selectedPlace.category}
        </span>
        <h2 className="text-2xl font-bold text-gray-900 leading-tight">{selectedPlace.name}</h2>
      </div>

      <div className="space-y-4">
        <p className="text-gray-600 text-sm">{selectedPlace.content}</p>
        <div className="py-4 border-t border-gray-100">
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <span className="w-6 mr-2">🕒</span>
            <span>09:00 - 18:00</span>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-4 pb-safe-area-bottom">
        <button
          onClick={handleFindRoute}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
        >
          <span>🚀</span> 길찾기
        </button>
      </div>
    </div>
  );
}
