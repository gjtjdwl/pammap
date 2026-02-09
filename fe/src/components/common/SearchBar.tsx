'use client';

import { useEffect, useState, useRef } from 'react';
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
  const inputRef = useRef<HTMLInputElement>(null);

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

  const handleInputClick = () => {
    onClick?.();
    // 포커스 유실 방지를 위해 약간의 지연 후 강제 포커스
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  return (
    <div className="mb-4">
      <div
        className="flex items-center gap-2 rounded-full bg-white px-4 py-3"
        style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
      >
        {showBackButton && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="뒤로 가기"
            className="flex items-center shrink-0" // shrink-0 추가 (찌그러짐 방지)
          >
            <ChevronLeft size={18} color={GRAY[700]} strokeWidth={2.5} />
          </button>
        )}

        <input
          ref={inputRef}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          onClick={handleInputClick}
          placeholder={placeholder}
          // [수정] min-w-0 추가: Flex 컨테이너 내에서 input이 넘치지 않도록 함
          className="flex-1 min-w-0 text-sm outline-none placeholder:text-gray-400 pl-1 bg-transparent"
        />
        <button
          type="button"
          onClick={handleSearch}
          aria-label="검색"
          // [수정] shrink-0 추가: 공간이 부족해도 버튼 사이즈 유지
          className="shrink-0 flex items-center"
        >
          <Search size={18} color={GRAY[700]} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
