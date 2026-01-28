import { create } from 'zustand';

// 상태 타입 정의
interface MapState {
  mapInstance: naver.maps.Map | null;
  setMapInstance: (map: naver.maps.Map) => void;

  selectedPlace: any | null;
  setSelectedPlace: (place: any | null) => void;

  myLocation: { lat: number; lng: number } | null;
  setMyLocation: (loc: { lat: number; lng: number }) => void;
}

// 스토어 생성
export const useMapStore = create<MapState>((set) => ({
  mapInstance: null,
  setMapInstance: (map) => set({ mapInstance: map }),

  selectedPlace: null,
  setSelectedPlace: (place) => set({ selectedPlace: place }),

  myLocation: null,
  setMyLocation: (loc) => set({ myLocation: loc }),
}));
