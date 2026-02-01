export interface ImagePoint {
  x: number;
  y: number;
}

export interface MapPoint {
  lat: number;
  lng: number;
}

export interface AdminZone {
  id: number;
  name: string;
  color: string;
  points: MapPoint[]; // 실제 네이버 지도 위경도 좌표
}
