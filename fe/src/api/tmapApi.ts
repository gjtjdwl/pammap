// src/api/tmapApi.ts
import axios from 'axios';

interface RouteParams {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  startName: string;
  endName: string;
}

export const getPedestrianRoute = async (params: RouteParams) => {
  // .env.local에 저장한 키를 가져옵니다.
  const appKey = process.env.NEXT_PUBLIC_TMAP_APP_KEY;

  if (!appKey) {
    throw new Error('TMAP App Key가 없습니다.');
  }

  // 클라이언트에서 직접 TMAP URL로 요청
  const response = await axios.post(
    'https://apis.openapi.sk.com/tmap/routes/pedestrian?version=1&format=json',
    {
      startX: params.startX,
      startY: params.startY,
      endX: params.endX,
      endY: params.endY,
      startName: encodeURIComponent(params.startName),
      endName: encodeURIComponent(params.endName),
      reqCoordType: 'WGS84GEO',
      resCoordType: 'WGS84GEO',
    },
    {
      headers: {
        appKey: appKey,
        'Content-Type': 'application/json',
      },
    },
  );

  return response.data;
};
