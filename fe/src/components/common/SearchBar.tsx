'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, Search } from 'lucide-react';
import { GRAY } from '@/utils/colors';

interface SearchBarProps {
  placeholder?: string;
  onSearch: (keyword: string) => void;
  // 검색 값이 존재할 때만 뒤로 가기 버튼 노출
  showBackButton?: boolean;
  // 뒤로 가기 버튼 클릭 시 동작
  onBack?: () => void;
  // 외부 값 제어
  value?: string;
  // 입력창 클릭 시 동작
  onClick?: () => void;
}

export default function SearchBar({
  placeholder = '축제',
  onSearch,
  showBackButton = false,
  onBack,
  value,
  onClick,
}: SearchBarProps) {
  const [keyword, setKeyword] = useState(value || '');

  // 외부 value가 변경되면 내부 keyword도 업데이트
  useEffect(() => {
    if (value !== undefined) {
      setKeyword(value);
    }
  }, [value]);

  const handleSearch = () => {
    onSearch(keyword.trim());
  };

  const handleBack = () => {
    setKeyword(''); // 입력값 초기화
    onBack?.();
  };

  return (
    <div className="mb-4">
      <div
        className="flex items-center gap-1 rounded-full bg-white px-5 py-3"
        style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
      >
        {showBackButton && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="뒤로 가기"
            className="flex items-center"
          >
            <ChevronLeft size={18} color={GRAY[700]} strokeWidth={2.5} />
          </button>
        )}

        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          onClick={onClick}
          placeholder={placeholder}
          className="flex-1 text-sm outline-none placeholder:text-gray-400 pl-1"
        />
        <button type="button" onClick={handleSearch} aria-label="검색">
          <Search size={18} color={GRAY[700]} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
