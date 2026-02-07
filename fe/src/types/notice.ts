export type NoticeType = 'MISSING_CHILD' | 'LOST_PROPERTY' | 'NOTICE' | 'ETC';

export interface NoticeTypeConfig {
  type: NoticeType;
  label: string;
  icon: string;
  color: string;
  titleTemplate: string;
  fields: {
    key: string;
    label: string;
    placeholder: string;
    required?: boolean;
    inputType?: 'text' | 'number' | 'select';
    options?: { value: string; label: string }[];
  }[];
  generateContent: (fields: Record<string, string>) => string;
}

export const NOTICE_TYPES: NoticeTypeConfig[] = [
  {
    type: 'MISSING_CHILD',
    label: '미아 발생',
    icon: '👶',
    color: '#ef4444',
    titleTemplate: '미아 발생',
    fields: [
      { key: 'name', label: '이름', placeholder: '홍길동', required: true },
      { key: 'age', label: '나이', placeholder: '5', required: true, inputType: 'number' },
      {
        key: 'gender',
        label: '성별',
        placeholder: '성별 선택',
        required: true,
        inputType: 'select',
        options: [
          { value: '남아', label: '남아' },
          { value: '여아', label: '여아' },
          { value: '알 수 없음', label: '알 수 없음' },
        ],
      },
      { key: 'features', label: '복장/특징', placeholder: '빨간 티셔츠, 안경 착용' },
    ],
    generateContent: (fields) =>
      `${fields.name}(${fields.age}세, ${fields.gender})` +
      (fields.features ? ` / ${fields.features}` : '') +
      `\n\n발견 시 안내소로 연락 바랍니다.`,
  },
  {
    type: 'LOST_PROPERTY',
    label: '분실물 안내',
    icon: '🎒',
    color: '#f59e0b',
    titleTemplate: '분실물 안내',
    fields: [
      { key: 'item', label: '물품', placeholder: '검정 지갑 (가죽, 카드 포함)', required: true },
      { key: 'location', label: '습득 장소', placeholder: '푸드코트 3번 테이블' },
    ],
    generateContent: (fields) =>
      `${fields.item}` +
      (fields.location ? ` - ${fields.location}에서 습득` : '') +
      `\n\n분실물센터에서 보관 중입니다.`,
  },
  {
    type: 'NOTICE',
    label: '일반 공지',
    icon: '📢',
    color: '#3b82f6',
    titleTemplate: '공지',
    fields: [
      { key: 'content', label: '공지 내용', placeholder: '공지 내용을 입력하세요', required: true },
    ],
    generateContent: (fields) => fields.content,
  },
  {
    type: 'ETC',
    label: '기타 안내',
    icon: '📋',
    color: '#6b7280',
    titleTemplate: '안내',
    fields: [
      { key: 'content', label: '안내 내용', placeholder: '안내 내용을 입력하세요', required: true },
    ],
    generateContent: (fields) => fields.content,
  },
];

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
