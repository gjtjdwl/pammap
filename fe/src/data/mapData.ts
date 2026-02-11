// 존 데이터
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

export interface SearchResultType {
  type: string;
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  category: string; // 예: "음식", "체험" 등
}
