'use client';

import { useMapStore } from '@/store/useMapStore';
import { formatDistance } from '@/utils/mapUtils';
import { Clock, MapPin } from 'lucide-react';

export default function NavigationDetail() {
  const { selectedPlace, navigation, setNavigation } = useMapStore();

  if (!selectedPlace || !navigation) return null;

  const handleEndNavigation = () => {
    setNavigation(null);
  };

  return (
    <div className="flex flex-col h-full justify-center pt-2">
      <div className="flex items-center gap-2 mb-1">
        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">
          길안내 중
        </span>
      </div>

      <h2 className="text-xl font-bold text-gray-900 mb-4">{selectedPlace.name}</h2>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gray-100 rounded-full">
            <Clock className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <div className="text-xs text-gray-500">소요 시간</div>
            <div className="font-bold text-lg">{Math.ceil(navigation.totalTime / 60)}분</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-2 bg-gray-100 rounded-full">
            <MapPin className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <div className="text-xs text-gray-500">남은 거리</div>
            <div className="font-bold text-lg">{formatDistance(navigation.totalDistance)}</div>
          </div>
        </div>
      </div>

      <button
        onClick={handleEndNavigation}
        className="mt-5 w-full bg-red-50 text-red-600 font-bold py-3 rounded-xl hover:bg-red-100 transition"
      >
        안내 종료
      </button>
    </div>
  );
}
