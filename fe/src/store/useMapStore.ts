import { create } from 'zustand';
import { ZoneDataType, FacilityDataType } from '@/data/mapData';

interface LocationType {
  lat: number;
  lng: number;
}

// 상태 타입 정의
interface MapState {
  map: naver.maps.Map | null;
  setMap: (map: naver.maps.Map) => void;

  selectedCategory: string | null; // 현재 선택된 카테고리 (예: 'TOILET')
  setSelectedCategory: (category: string | null) => void;

  selectedPlace: any | null;
  setSelectedPlace: (place: any | null) => void;

  myLocation: LocationType | null;
  setMyLocation: (loc: LocationType) => void;

  zones: ZoneDataType[];
  setZones: (zones: ZoneDataType[]) => void;

  facilities: FacilityDataType[];
  setFacilities: (facilities: FacilityDataType[]) => void;

  routePath: naver.maps.LatLng[] | null;
  setRoutePath: (path: naver.maps.LatLng[] | null) => void;
}

// 스토어 생성
export const useMapStore = create<MapState>((set) => ({
  map: null,
  setMap: (map) => set({ map: map }),

  selectedCategory: null,
  setSelectedCategory: (category) => set({ selectedCategory: category }),

  selectedPlace: null,
  setSelectedPlace: (place) => set({ selectedPlace: place }),

  myLocation: null,
  setMyLocation: (loc) => set({ myLocation: loc }),

  zones: [],
  setZones: (zones) => set({ zones }),

  facilities: [],
  setFacilities: (facilities) => set({ facilities }),

  routePath: null,
  setRoutePath: (path) => set({ routePath: path }),
}));
