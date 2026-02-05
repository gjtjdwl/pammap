// src/types/festivalSearch.ts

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

export interface FestivalSearchParams {
  keyword?: string;
  province?: Province;
  month?: number; // 1~12
}

export interface FestivalSearchResult {
  id: number;
  name: string;
  address: string;
  province: Province;
  description: string;
  organization: string;
  contact: string;
  homepageLink: string;
  snsLink: string;
  price: number;
  startDate: string; // "YYYY-MM-DD" 형식
  endDate: string; // "YYYY-MM-DD" 형식
  nowHolding: boolean;
  longitude: number;
  latitude: number;
  distance: number | null; // 사용자 위치로부터의 거리 (단위: km)
  imageUrl?: string; // 대표 이미지 URL
}
