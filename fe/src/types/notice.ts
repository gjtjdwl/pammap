export interface Notice {
  id: number;
  festivalId: number;
  writerId: number;
  title: string;
  content: string;
  isActive: boolean;
  expiredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoticeResponse {
  status: string;
  message: string;
  data: Notice[];
}

export interface CreateNoticeRequest {
  title: string;
  content: string;
  isActive: boolean;
  writerId: number;
  expiredAt: string;
}

export interface UpdateNoticeRequest {
  title?: string;
  content?: string;
  isActive?: boolean;
  expiredAt?: string;
}
