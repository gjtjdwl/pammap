// src/api/festivalApi.ts

import api from '@/api/axios';
import { FestivalDetailResponse } from '@/types/festival';

// 축제 세부 정보 API 호출
export const getFestivalById = async (festivalId: number) =>
  api.get<FestivalDetailResponse>(`/festivals/${festivalId}`).then((res) => res.data);
