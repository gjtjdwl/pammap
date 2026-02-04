// 존 데이터
export interface ZoneDataType {
  id: number;
  name: string;
  category: string;
  spotList: SpotType[];
}
export interface SpotType {
  latitude: number;
  longitude: number;
}
// 편의시설 데이터
export interface FacilityDataType {
  id: number;
  name: string;
  category:
    | 'TOILET'
    | 'PARKING'
    | 'REST_AREA'
    | 'INFORMATION_CENTER'
    | 'FIRST_AID'
    | 'OTHERS'
    | 'WHEELCHAIR_RENTAL'
    | 'NURSING_ROOM'
    | 'BOOTH';

  // 부스 전용 상세 카테고리
  content: string; // 안내 문구 (예: "무료 주차 가능")

  // 날짜/시간 포맷
  startTime: string; // "HH:mm:ss"
  endTime: string; // "HH:mm:ss"
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"

  longitude: number;
  latitude: number;
}

export interface FestivalLocation {
  id: number;
  name: string;
  category: string;
  lat: number;
  lng: number;
  isWeekendOnly?: boolean;
}

export interface FestivalZone {
  id: number;
  name: string;
  coordinates: number[][] | number[][][];
}

export interface FestivalMapData {
  festivalId: string;
  roadData: FestivalZone[];
  bridgeData: FestivalZone[];
  streetData: FestivalZone[];
  parkingData: FestivalZone[];
  icePanel: FestivalZone[];
  locationData: FestivalLocation[];
}
