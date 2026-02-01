import type {
  Notice,
  NoticeResponse,
  CreateNoticeRequest,
  UpdateNoticeRequest,
} from '@/types/notice';

// API Base URL (환경변수 또는 직접 설정)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

// 공통 fetch 함수
async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

// [GET] 전체 공지 조회
export async function fetchNotices(festivalId: string): Promise<Notice[]> {
  try {
    const result = await apiFetch<NoticeResponse>(`/festivals/${festivalId}/emergency-notices`);
    return result.data || [];
  } catch (error) {
    console.error('공지 조회 실패:', error);
    return [];
  }
}

// [POST] 공지 등록
export async function createNotice(
  festivalId: string,
  data: CreateNoticeRequest,
): Promise<Notice | null> {
  try {
    const result = await apiFetch<{ data: Notice }>(`/festivals/${festivalId}/emergency-notices`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result.data;
  } catch (error) {
    console.error('공지 등록 실패:', error);
    throw error;
  }
}

// [PUT] 공지 수정
export async function updateNotice(
  festivalId: string,
  noticeId: number,
  data: UpdateNoticeRequest,
): Promise<Notice | null> {
  try {
    const result = await apiFetch<{ data: Notice }>(
      `/festivals/${festivalId}/emergency-notices/${noticeId}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
    );
    return result.data;
  } catch (error) {
    console.error('공지 수정 실패:', error);
    throw error;
  }
}

// [DELETE] 공지 삭제
export async function deleteNotice(festivalId: string, noticeId: number): Promise<void> {
  try {
    await apiFetch(`/festivals/${festivalId}/emergency-notices/${noticeId}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('공지 삭제 실패:', error);
    throw error;
  }
}
