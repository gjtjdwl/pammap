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

  selectedPlace: any | null;
  setSelectedPlace: (place: any | null) => void;

  myLocation: LocationType | null;
  setMyLocation: (loc: LocationType) => void;

  zones: ZoneDataType[];
  setZones: (zones: ZoneDataType[]) => void;

  facilities: FacilityDataType[];
  setFacilities: (facilities: FacilityDataType[]) => void;
}

// 스토어 생성
export const useMapStore = create<MapState>((set) => ({
  map: null,
  setMap: (map) => set({ map: map }),

  selectedPlace: null,
  setSelectedPlace: (place) => set({ selectedPlace: place }),

  myLocation: null,
  setMyLocation: (loc) => set({ myLocation: loc }),

  zones: [],
  setZones: (zones) => set({ zones }),

  facilities: [],
  setFacilities: (facilities) => set({ facilities }),
}));
