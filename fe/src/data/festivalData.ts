export interface FestivalData {
  id: string; // 영문 ID (URL 및 키로 사용)
  region: string; // 한글 지역명 (화면 표시용)
  title: string;
  description: string;
  location: string;
  period: string;
  temp: string;
  imgSrc: string;
  url: string;
}

export const festivals: Record<string, FestivalData> = {
  gangwon: {
    id: 'gangwon',
    region: '강원',
    title: '얼음나라화천 산천어축제',
    description: 'CNN이 선정한 겨울 7대 불가사의, 얼음 위에서 즐기는 짜릿한 손맛!',
    location: '화천군 화천천',
    period: '2026.01.10 ~ 2026.02.01',
    temp: '-12° | -3°',
    imgSrc: '/gangwon.png',
    url: 'https://www.narafestival.com/01_icenara/',
  },
  gyeonggi: {
    id: 'gyeonggi',
    region: '경기',
    title: '안성맞춤 남사당 바우덕이축제',
    description: '조선시대 여성 꼭두쇠 바우덕이의 예술혼을 기리는 대한민국 대표 전통 축제입니다.',
    location: '안성맞춤랜드',
    period: '2025.10.03 ~ 2025.10.06',
    temp: '14° | 24°',
    imgSrc: '',
    url: 'https://www.anseong.go.kr/festival/main.do',
  },
  gyeongnam: {
    id: 'gyeongnam',
    region: '경남',
    title: '진주남강유등축제',
    description: '남강 위에 수놓아진 아름다운 유등의 물결, 역사와 빛이 어우러진 밤.',
    location: '진주성 및 남강 일원',
    period: '2025.10.08 ~ 2025.10.22',
    temp: '13° | 22°',
    imgSrc: '',
    url: 'https://yudeung.com/',
  },
  gyeongbuk: {
    id: 'gyeongbuk',
    region: '경북',
    title: '안동국제탈춤페스티벌',
    description: '세계 속의 탈, 신명나는 춤판! 한국 정신문화의 수도 안동에서 만나는 흥.',
    location: '안동 탈춤공원',
    period: '2025.09.27 ~ 2025.10.06',
    temp: '15° | 25°',
    imgSrc: '',
    url: 'https://www.maskdance.com/2024/main.asp',
  },
  jeonnam: {
    id: 'jeonnam',
    region: '전남',
    title: '담양대나무축제',
    description: '푸른 대나무 숲에서의 힐링, 죽녹원에서 즐기는 생태 문화 축제.',
    location: '죽녹원 및 관방제림',
    period: '2025.05.11 ~ 2025.05.15',
    temp: '16° | 26°',
    imgSrc: '',
    url: 'https://www.bamboofestival.co.kr/',
  },
  jeonbuk: {
    id: 'jeonbuk',
    region: '전북',
    title: '임실N치즈축제',
    description: '고소한 치즈 향기 가득한 유럽풍 테마파크에서 즐기는 맛있는 축제.',
    location: '임실치즈테마파크',
    period: '2025.10.03 ~ 2025.10.06',
    temp: '14° | 23°',
    imgSrc: '',
    url: 'https://www.imsilfestival.com/',
  },
  chungnam: {
    id: 'chungnam',
    region: '충남',
    title: '보령머드축제',
    description: '세계인과 함께 뒹구는 신나는 머드 체험! 대한민국 대표 여름 축제.',
    location: '대천해수욕장',
    period: '2025.07.19 ~ 2025.08.04',
    temp: '25° | 32°',
    imgSrc: '',
    url: 'https://www.mudfestival.or.kr/festival/view',
  },
  chungbuk: {
    id: 'chungbuk',
    region: '충북',
    title: '괴산고추축제',
    description: '유기농의 메카 괴산에서 펼쳐지는 매콤하고 달콤한 고추 이야기.',
    location: '괴산유기농엑스포광장',
    period: '2025.08.29 ~ 2025.09.01',
    temp: '22° | 29°',
    imgSrc: '',
    url: 'http://spicy-fe.kr/pepper/',
  },
  jeju: {
    id: 'jeju',
    region: '제주',
    title: '탐라문화제',
    description: '제주의 신화와 역사가 살아 숨 쉬는 축제, 탐라 천년의 얼을 잇다.',
    location: '산지천 및 칠성로',
    period: '2025.10.05 ~ 2025.10.09',
    temp: '18° | 24°',
    imgSrc: '',
    url: 'http://www.tamnafestival.kr/',
  },
};

export function getFestivalById(id: string): FestivalData | undefined {
  // 객체에서 id(키)로 바로 값을 꺼냄 (속도 훨씬 빠름)
  return festivals[id];
}
