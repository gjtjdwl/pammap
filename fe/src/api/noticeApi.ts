import api from '@/api/axios';
import type {
  Notice,
  NoticeResponse,
  CreateNoticeRequest,
  UpdateNoticeRequest,
} from '@/types/notice';

// [공지 관련 API] 별도의 axios.create 대신 공통 인스턴스(api)를 사용합니다.

export const fetchNotices = async (festivalId: string): Promise<Notice[]> => {
  try {
    // baseURL이 이미 설정되어 있으므로 상대 경로만 작성합니다.
    const res = await api.get<NoticeResponse>(`festivals/${festivalId}/emergency-notices`);
    return res.data.data || [];
  } catch (error) {
    console.error('공지 조회 실패:', error);
    return [];
  }
};

export const fetchActiveNotice = async (festivalId: string): Promise<Notice | null> => {
  try {
    const res = await api.get<NoticeResponse>(`festivals/${festivalId}/emergency-notices/active`);
    // 활성화된 공지 중 첫 번째 반환
    return res.data.data && res.data.data.length > 0 ? res.data.data[0] : null;
  } catch (error) {
    console.error('활성화된 공지 조회 실패:', error);
    return null;
  }
};

export const fetchActiveNotices = async (festivalId: string): Promise<Notice[]> => {
  try {
    const res = await api.get<NoticeResponse>(`festivals/${festivalId}/emergency-notices/active`);
    // 모든 활성화된 공지 반환
    return res.data.data || [];
  } catch (error) {
    console.error('활성화된 공지 목록 조회 실패:', error);
    return [];
  }
};

export const createNotice = async (
  festivalId: string,
  data: CreateNoticeRequest,
): Promise<Notice | null> => {
  try {
    const res = await api.post<{ data: Notice }>(`festivals/${festivalId}/emergency-notices`, data);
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
    const res = await api.put<{ data: Notice }>(
      `festivals/${festivalId}/emergency-notices/${noticeId}`,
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
    await api.delete(`festivals/${festivalId}/emergency-notices/${noticeId}`);
  } catch (error) {
    console.error('공지 삭제 실패:', error);
    throw error;
  }
};
