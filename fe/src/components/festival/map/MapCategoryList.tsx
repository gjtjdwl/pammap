'use client';

import { useMapStore } from '@/store/useMapStore';
import { CATEGORIES, getDistance } from '@/utils/mapUtils';
import { getRoute } from '@/api/tmapApi';

// 빠른 길찾기 버튼 설정
const QUICK_BUTTONS = [
  {
    label: '🏃화장실 급할 때',
    category: 'TOILET',
    // Tailwind Indigo-500 (#6366f1) / Indigo-700 (#4338ca)
    theme: { bg: '#6366f1', border: '#4338ca' },
  },
  {
    label: '🚑응급상황',
    category: 'FIRST_AID',
    // Tailwind Red-500 (#ef4444) / Red-700 (#b91c1c)
    theme: { bg: '#ef4444', border: '#b91c1c' },
  },
  {
    label: '🦽휠체어 대여소',
    category: 'WHEELCHAIR_RENTAL',
    // Tailwind Blue-500 (#3b82f6) / Blue-700 (#1d4ed8)
    theme: { bg: '#3b82f6', border: '#1d4ed8' },
  },
  {
    label: '🍼수유실',
    category: 'NURSING_ROOM',
    theme: { bg: '#ff81c0ff', border: '#be185d' },
  },
  {
    label: '🪑쉼터',
    category: 'REST_AREA',
    theme: { bg: '#10b981', border: '#047857' },
  },
];

export default function MapCategoryList() {
  const {
    selectedCategory,
    setSelectedCategory,
    setSelectedPlace,
    setNavigation,
    setSearchKeyword,
    facilities,
    myLocation,
  } = useMapStore();

  const handleCategoryClick = (code: string) => {
    if (selectedCategory === code) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(code);
      setSelectedPlace(null);
      setNavigation(null);
      setSearchKeyword('');
    }
  };

  // 즉시 길찾기 핸들러
  const handleQuickSearch = async (targetCategory: string) => {
    // 1. 내 위치 확인
    if (!myLocation) {
      alert('현재 위치를 찾을 수 없어 길찾기를 할 수 없습니다.\n위치 권한을 확인해주세요.');
      return;
    }

    // 2. 해당 카테고리 중 가장 가까운 시설 찾기
    const targets = facilities.filter((f) => f.category === targetCategory);

    if (targets.length === 0) {
      alert('주변에 해당 시설이 없습니다.');
      return;
    }

    // 거리순 정렬
    const sortedTargets = targets.sort((a, b) => {
      const distA = getDistance(myLocation.lat, myLocation.lng, a.latitude, a.longitude);
      const distB = getDistance(myLocation.lat, myLocation.lng, b.latitude, b.longitude);
      return distA - distB;
    });

    const nearestPlace = sortedTargets[0];

    // 3. 경로 탐색 API 호출
    try {
      const data = await getRoute({
        startX: myLocation.lng,
        startY: myLocation.lat,
        endX: nearestPlace.longitude,
        endY: nearestPlace.latitude,
        startName: '내위치',
        endName: nearestPlace.name,
      });

      const path: naver.maps.LatLng[] = [];
      data.features.forEach((feature: any) => {
        if (feature.geometry.type === 'LineString') {
          feature.geometry.coordinates.forEach((coord: [number, number]) => {
            path.push(new naver.maps.LatLng(coord[1], coord[0]));
          });
        }
      });

      const totalDistance = data.features[0]?.properties?.totalDistance || 0;
      const totalTime = data.features[0]?.properties?.totalTime || 0;

      // 4. 상태 업데이트
      // 줌 방지 위해 setState로 한 번에 처리
      useMapStore.setState({
        searchKeyword: '',
        selectedCategory: null,
        selectedPlace: nearestPlace,
        navigation: { path, totalDistance, totalTime },
      });
    } catch (error) {
      console.error(error);
      alert('경로를 계산하는 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="absolute top-4 left-0 w-full z-[100]">
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mask-gradient">
        <div className="pl-[1px]"></div>

        {/* [하드코딩] 부스 버튼 (맨 앞) */}
        <button
          onClick={() => handleCategoryClick('BOOTH')}
          className={`
            relative flex-shrink-0 flex items-center gap-1 px-4 py-2 mr-1 rounded-full shadow-md text-sm font-bold whitespace-nowrap transition-all active:scale-95
            ${
              selectedCategory === 'BOOTH'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }
          `}
        >
          <span>🎪</span>
          <span>전체 부스</span>
        </button>

        {/* QUICK_BUTTONS 배열을 순회하며 버튼 생성 */}
        {QUICK_BUTTONS.map((btn) => (
          <button
            key={btn.category}
            onClick={() => handleQuickSearch(btn.category)}
            className="shiny-btn relative flex-shrink-0 flex items-center gap-1 px-4 py-2 mr-1 rounded-full text-white shadow-lg font-bold text-sm whitespace-nowrap overflow-hidden active:scale-95 transition-transform"
            style={
              {
                '--btn-bg': btn.theme.bg,
                '--btn-border': btn.theme.border,
              } as React.CSSProperties
            }
          >
            {/* 텍스트 내용 */}
            {btn.label}
          </button>
        ))}
        {CATEGORIES.map((cat) => (
          <button
            key={cat.code}
            onClick={() => handleCategoryClick(cat.code)}
            className={`
              flex items-center gap-1 px-4 py-2 rounded-full shadow-md text-sm font-bold whitespace-nowrap transition-all active:scale-95
              ${
                selectedCategory === cat.code
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }
            `}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
        <div className="pr-[1px]"></div>
      </div>
    </div>
  );
}
