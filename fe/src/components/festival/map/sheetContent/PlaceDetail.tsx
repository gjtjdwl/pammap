'use client';

import { useMapStore } from '@/store/useMapStore';

import useNavigation from '@/hooks/useNavigation';

export default function PlaceDetail() {
  const { selectedPlace } = useMapStore();
  const { navigateDirectly } = useNavigation();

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
          onClick={() => navigateDirectly(selectedPlace)}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
        >
          길찾기
        </button>
      </div>
    </div>
  );
}
