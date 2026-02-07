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
      { key: 'name', label: '아이 이름', placeholder: '홍길동', required: true },
      { key: 'age', label: '나이', placeholder: '5', required: true },
      { key: 'gender', label: '성별', placeholder: '남자/여자', required: true },
      { key: 'clothing', label: '복장', placeholder: '빨간색 티셔츠, 청바지' },
      { key: 'features', label: '특징', placeholder: '안경 착용, 단발머리' },
      { key: 'lastSeen', label: '마지막 목격 장소', placeholder: '메인 무대 앞' },
    ],
    generateContent: (fields) =>
      `${fields.name} (${fields.gender}, ${fields.age}세)\n` +
      (fields.clothing ? `복장: ${fields.clothing}\n` : '') +
      (fields.features ? `특징: ${fields.features}\n` : '') +
      (fields.lastSeen ? `마지막 목격 장소: ${fields.lastSeen}\n` : '') +
      `\n해당 아이를 발견하신 분은 가까운 안내소로 연락 부탁드립니다.`,
  },
  {
    type: 'LOST_PROPERTY',
    label: '분실물 안내',
    icon: '🎒',
    color: '#f59e0b',
    titleTemplate: '분실물 안내',
    fields: [
      { key: 'item', label: '물품명', placeholder: '검정색 지갑', required: true },
      { key: 'foundLocation', label: '습득 장소', placeholder: '푸드코트 3번 테이블' },
      { key: 'description', label: '물품 설명', placeholder: '가죽 소재, 카드 여러 장 포함' },
    ],
    generateContent: (fields) =>
      `${fields.item}\n` +
      (fields.foundLocation ? `습득 장소: ${fields.foundLocation}\n` : '') +
      (fields.description ? `설명: ${fields.description}\n` : '') +
      `\n분실물센터에서 보관 중이오니, 본인 확인 후 수령 가능합니다.`,
  },
  {
    type: 'NOTICE',
    label: '일반 공지',
    icon: '📢',
    color: '#3b82f6',
    titleTemplate: '공지 사항',
    fields: [
      {
        key: 'title',
        label: '공지 제목',
        placeholder: '우천 시 프로그램 변경 안내',
        required: true,
      },
      { key: 'content', label: '공지 내용', placeholder: '내용을 입력하세요', required: true },
    ],
    generateContent: (fields) => fields.content,
  },
  {
    type: 'ETC',
    label: '기타 안내',
    icon: '📋',
    color: '#6b7280',
    titleTemplate: '안내 사항',
    fields: [
      { key: 'title', label: '제목', placeholder: '제목을 입력하세요', required: true },
      { key: 'content', label: '내용', placeholder: '내용을 입력하세요', required: true },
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
