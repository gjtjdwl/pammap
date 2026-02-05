// src/types/nearbyFestival.ts

// 지역 코드 타입
export type Province =
  | 'GYEONGGI'
  | 'GANGWON'
  | 'CHUNGBUK'
  | 'CHUNGNAM'
  | 'JEONBUK'
  | 'JEONNAM'
  | 'GYEONGBUK'
  | 'GYEONGNAM'
  | 'JEJU'
  | 'SEOUL'
  | 'BUSAN'
  | 'DAEJEON'
  | 'INCHEON'
  | 'ULSAN'
  | 'DAEGU'
  | 'GWANGJU';

// 사용자의 위경도를 기준으로 가까운 축제 목록 API 응답
export interface NearbyFestival {
  id: number;
  name: string;
  address: string;
  province: Province;
  description: string;
  organization: string;
  contact: string;
  homepageLink: string | null;
  snsLink: string | null;
  price: number | null;
  startDate: string; // "YYYY-MM-DD" 형식
  endDate: string; // "YYYY-MM-DD" 형식
  nowHolding: boolean;
  longitude: number;
  latitude: number;
  distance: number; // 사용자 위치로부터의 거리 (단위: km)
  imageUrl: string | null; // 대표 이미지 URL
}

// 목록 응답 타입
export type NearbyFestivalResponse = NearbyFestival[];
