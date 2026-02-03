// src/types/festival.ts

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

// 축제 세부 정보 데이터 API 응답 내 이미지 정보
export interface FestivalImage {
  imageUrl: string;
  type: 'MAIN';
}

// 축제 세부 정보 데이터 API 응답
export interface FestivalDetailResponse {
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
}
