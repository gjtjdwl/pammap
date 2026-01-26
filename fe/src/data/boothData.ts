export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description?: string;
}

export interface Booth {
  id: string;
  name: string;
  category: '먹거리' | '살거리' | '체험거리';
  detailCategory: string;
  time: string;
  location: string;
  description: string;
  hasPayment: boolean;
  image?: string;
  menu?: MenuItem[]; // 선택적 속성
  status: '여유' | '보통' | '혼잡' | '매우 혼잡';
  waitingTeams: number;
  feeInfo?: string;
}

export const BOOTH_DATA: Booth[] = [
  {
    id: 'bultaneun-dakgangjeong',
    name: '불타는 닭강정',
    category: '먹거리',
    detailCategory: '닭강정',
    time: '11:30~17:30',
    location: 'A구역 1번',
    description: '매운맛 단계 선택 가능한 인기 닭강정 트럭',
    hasPayment: true,
    status: '매우 혼잡',
    waitingTeams: 9,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=200&h=200&fit=crop',
    menu: [
      { id: 'm1', name: '간장 닭강정', price: 6000, description: '짭짤달콤한 간장 양념 닭강정' },
      { id: 'm2', name: '매운 닭강정', price: 6000, description: '불향 가득한 매운 닭강정' },
    ],
  },
  {
    id: 'rara-jjukkumi',
    name: '라라쭈꾸미',
    category: '먹거리',
    detailCategory: '쭈꾸미',
    time: '12:00~19:00',
    location: 'A구역 2번',
    description: '쭈꾸미 볶음과 주먹밥을 즉석에서 조리',
    hasPayment: true,
    status: '보통',
    waitingTeams: 6,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop',
    menu: [], // 에러 방지를 위해 빈 배열로 초기화하거나 렌더링 시 체크 필수
  },
  {
    id: 'churo-dog',
    name: '츄로도그',
    category: '먹거리',
    detailCategory: '츄러스',
    time: '10:00~17:00',
    location: 'A구역 3번',
    description: '츄러스와 핫도그가 결합된 디저트 트럭',
    hasPayment: true,
    status: '보통',
    waitingTeams: 3,
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=200&h=200&fit=crop',
    menu: [
      { id: 'c1', name: '오리지널 츄러스', price: 4000 },
      { id: 'c2', name: '초코 츄러스', price: 4500 },
    ],
  },
];
