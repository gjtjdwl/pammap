'use client';

import { useMapStore } from '@/store/useMapStore';
import { CATEGORIES } from '@/utils/mapUtils';
import useNavigation from '@/hooks/useNavigation';

// 빠른 길찾기 버튼 설정
const QUICK_BUTTONS = [
  {
    label: '🏃 화장실 급할 때',
    category: 'TOILET',
    // Tailwind Indigo-500 (#6366f1) / Indigo-700 (#4338ca)
    theme: { bg: '#6366f1', border: '#4338ca' },
  },
  {
    label: '🚑 응급상황',
    category: 'FIRST_AID',
    // Tailwind Red-500 (#ef4444) / Red-700 (#b91c1c)
    theme: { bg: '#ef4444', border: '#b91c1c' },
  },
  {
    label: '🦽 휠체어 대여소',
    category: 'WHEELCHAIR_RENTAL',
    // Tailwind Blue-500 (#3b82f6) / Blue-700 (#1d4ed8)
    theme: { bg: '#3b82f6', border: '#1d4ed8' },
  },
  {
    label: '🍼 수유실',
    category: 'NURSING_ROOM',
    theme: { bg: 'rgb(255, 166, 0)', border: '#ab9700' },
  },
  {
    label: '🪑 쉼터',
    category: 'REST_AREA',
    theme: { bg: '#00bc7d', border: '#047857' },
  },
];

export default function MapCategoryList() {
  const {
    selectedCategory,
    setSelectedCategory,
    setSelectedPlace,
    setNavigation,
    setSearchKeyword,
    setSelectedZoneId,
  } = useMapStore();
  const { quickNavigate } = useNavigation();

  const handleCategoryClick = (code: string) => {
    if (selectedCategory === code) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(code);
      setSelectedPlace(null);
      setNavigation(null);
      setSearchKeyword('');
      setSelectedZoneId(null);
    }
  };

  return (
    <div className="absolute top-4 left-0 w-full z-[100]">
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mask-gradient">
        <div className="pl-[8px]"></div>

        {/* 부스 버튼 (맨 앞) */}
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
            onClick={() => quickNavigate(btn.category)}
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
