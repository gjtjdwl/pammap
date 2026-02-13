export interface ZoneDataType {
  description: string;
  id: number;
  name: string;
  category: string;
  spotList: SpotType[];
  color: string;
}

export interface SpotType {
  latitude: number;
  longitude: number;
}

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

  content: string; // 안내 문구 (예: "무료 주차 가능")
  longitude: number;
  latitude: number;
}

export interface BoothDataType extends FacilityDataType {
  category: 'BOOTH';
  startTime: string; // "HH:mm:ss"
  endTime: string; // "HH:mm:ss"
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
}

export interface SearchResultType {
  type: string;
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  category: string; // 예: "음식", "체험" 등
}
