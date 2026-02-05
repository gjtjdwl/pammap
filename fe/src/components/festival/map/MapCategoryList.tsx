'use client';

import { useMapStore } from '@/store/useMapStore';
import { CATEGORIES } from '@/utils/mapUtils';

export default function MapCategoryList() {
  const { selectedCategory, setSelectedCategory, setSelectedPlace, setNavigation } = useMapStore();

  const handleCategoryClick = (code: string) => {
    if (selectedCategory === code) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(code);
      setSelectedPlace(null);
      setNavigation(null);
      // [수정] 카테고리 선택 시 검색 모드 종료
      const { setSearchKeyword } = useMapStore.getState(); // hook 내부에서 가져오거나 위에서 destructuring
      setSearchKeyword('');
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
