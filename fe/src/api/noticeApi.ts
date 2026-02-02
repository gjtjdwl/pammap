import axios from 'axios';
import type {
  Notice,
  NoticeResponse,
  CreateNoticeRequest,
  UpdateNoticeRequest,
} from '@/types/notice';

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

// 공지 관련 API 인스턴스
export const NoticeAPI = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchNotices = async (festivalId: string): Promise<Notice[]> => {
  try {
    const res = await NoticeAPI.get<NoticeResponse>(`festival/${festivalId}/emergency-notices`);
    return res.data.data || [];
  } catch (error) {
    console.error('공지 조회 실패:', error);
    return [];
  }
};

export const createNotice = async (
  festivalId: string,
  data: CreateNoticeRequest,
): Promise<Notice | null> => {
  try {
    const res = await NoticeAPI.post<{ data: Notice }>(
      `festival/${festivalId}/emergency-notices`,
      data,
    );
    return res.data.data;
  } catch (error) {
    console.error('공지 등록 실패:', error);
    throw error;
  }
};

export const updateNotice = async (
  festivalId: string,
  noticeId: number,
  data: UpdateNoticeRequest,
): Promise<Notice | null> => {
  try {
    const res = await NoticeAPI.put<{ data: Notice }>(
      `festival/${festivalId}/emergency-notices/${noticeId}`,
      data,
    );
    return res.data.data;
  } catch (error) {
    console.error('공지 수정 실패:', error);
    throw error;
  }
};

export const deleteNotice = async (festivalId: string, noticeId: number): Promise<void> => {
  try {
    await NoticeAPI.delete(`festival/${festivalId}/emergency-notices/${noticeId}`);
  } catch (error) {
    console.error('공지 삭제 실패:', error);
    throw error;
  }
};
