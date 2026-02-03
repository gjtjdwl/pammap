'use client';

import { useMapStore } from '@/store/useMapStore';

// 카테고리 데이터 (나중에 data 폴더로 빼도 됩니다)
const CATEGORIES = [
  { label: '화장실', code: 'TOILET', icon: '🚻' },
  { label: '편의시설', code: 'OTHERS', icon: '📦' },
  { label: '쉼터', code: 'REST_AREA', icon: '🪑' },
  { label: '의무실', code: 'FIRST_AID', icon: '🏥' },
  { label: '주차장', code: 'PARKING', icon: '🅿️' },
  { label: '안내소', code: 'INFORMATION_CENTER', icon: 'ℹ️' },
];

export default function MapCategoryList() {
  const { selectedCategory, setSelectedCategory, setSelectedPlace } = useMapStore();

  const handleCategoryClick = (code: string) => {
    if (selectedCategory === code) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(code);
      setSelectedPlace(null); // 지도의 핀을 보게 하기 위해 상세 창 닫기
    }
  };

  return (
    <div className="absolute top-4 left-0 w-full z-[100]">
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mask-gradient">
        <div className="pl-[1px]"></div>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.code}
            onClick={() => handleCategoryClick(cat.code)}
            className={`
              flex items-center gap-1 px-4 py-2 rounded-full shadow-md text-sm font-bold whitespace-nowrap transition-all active:scale-95
              ${
                selectedCategory === cat.code
                  ? 'bg-blue-600 text-white ring-2 ring-blue-300'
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
