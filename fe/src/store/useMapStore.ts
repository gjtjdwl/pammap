import { create } from 'zustand';
import { ZoneDataType, FacilityDataType, BoothDataType } from '@/types/map';

interface LocationType {
  lat: number;
  lng: number;
}
export interface NavigationType {
  path: naver.maps.LatLng[];
  totalDistance: number;
  totalTime: number;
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

  facilities: (FacilityDataType | BoothDataType)[];
  setFacilities: (facilities: (FacilityDataType | BoothDataType)[]) => void;

  navigation: NavigationType | null;
  setNavigation: (nav: NavigationType | null) => void;

  searchKeyword: string;
  setSearchKeyword: (keyword: string) => void;

  searchResults: (FacilityDataType | BoothDataType)[];
  setSearchResults: (results: (FacilityDataType | BoothDataType)[]) => void;

  selectedZoneId: number | null;
  setSelectedZoneId: (zoneId: number | null) => void;

  zoneBooths: BoothDataType[];
  setZoneBooths: (booths: BoothDataType[]) => void;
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

  navigation: null,
  setNavigation: (nav) => set({ navigation: nav }),

  searchKeyword: '',
  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),

  searchResults: [],
  setSearchResults: (results) => set({ searchResults: results }),

  selectedZoneId: null,
  setSelectedZoneId: (zoneId) => set({ selectedZoneId: zoneId }),

  zoneBooths: [],
  setZoneBooths: (booths) => set({ zoneBooths: booths }),
}));
