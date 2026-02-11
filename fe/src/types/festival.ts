// 축제 세부 정보 데이터 API 응답 내 이미지 정보
export interface FestivalImage {
  imageUrl: string;
  type: 'MAIN';
}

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

// 통합된 축제 데이터 타입
export interface FestivalDataType {
  id: number;
  name: string;
  address: string;
  province: Province;
  description: string;
  organization: string;
  contact: string;
  homepageLink: string | null; // Nullable for compatibility
  snsLink: string | null; // Nullable for compatibility
  price: number | null; // Nullable for compatibility
  startDate: string; // "YYYY-MM-DD" 형식
  endDate: string; // "YYYY-MM-DD" 형식
  nowHolding: boolean;
  longitude: number;
  latitude: number;
  distance?: number | null; // Optional/Nullable
  imageUrl?: string | null; // Optional/Nullable
}

export interface FestivalSearchParams {
  keyword?: string;
  province?: Province;
  month?: number; // 1~12
}

// 목록 응답 타입
export type FestivalDataListResponse = FestivalDataType[];
