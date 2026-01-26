export interface Festival {
  id: string;
  region: string;
  name: string;
  url: string;
}

export const festivals: Festival[] = [
  {
    id: 'gangwon',
    region: '강원',
    name: '얼음나라화천산천어축제',
    url: 'https://www.narafestival.com/01_icenara/',
  },
  {
    id: 'gyeonggi',
    region: '경기',
    name: '안성맞춤 남사당 바우덕이축제',
    url: 'https://www.anseong.go.kr/festival/main.do',
  },
  { id: 'gyeongnam', region: '경남', name: '진주남강유등축제', url: 'https://yudeung.com/' },
  {
    id: 'gyeongbuk',
    region: '경북',
    name: '안동국제탈춤페스티벌',
    url: 'https://www.maskdance.com/2024/main.asp',
  },
  {
    id: 'jeonnam',
    region: '전남',
    name: '담양대나무축제',
    url: 'https://www.bamboofestival.co.kr/',
  },
  { id: 'jeonbuk', region: '전북', name: '임실N치즈축제', url: 'https://www.imsilfestival.com/' },
  {
    id: 'chungnam',
    region: '충남',
    name: '보령머드축제',
    url: 'https://www.mudfestival.or.kr/festival/view',
  },
  { id: 'chungbuk', region: '충북', name: '괴산고추축제', url: 'http://spicy-fe.kr/pepper/' },
  { id: 'jeju', region: '제주', name: '탐라문화제', url: 'http://www.tamnafestival.kr/' },
];

export function getFestivalById(id: string): Festival | undefined {
  return festivals.find((festival) => festival.id === id);
}
