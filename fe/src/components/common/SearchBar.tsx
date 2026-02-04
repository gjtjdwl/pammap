'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (keyword: string) => void;
}

export default function SearchBar({ placeholder = '축제', onSearch }: SearchBarProps) {
  const [keyword, setKeyword] = useState('');

  const handleSearch = () => {
    if (!onSearch) return;
    onSearch(keyword.trim());
  };

  return (
    <div className="mb-4">
      <div
        className="flex items-center gap-2 rounded-full bg-white px-4 py-3"
        style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
      >
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder={placeholder}
          className="flex-1 text-sm outline-none placeholder:text-gray-400"
        />
        <button onClick={handleSearch} className="text-gray-500" aria-label="검색">
          <Search size={18} />
        </button>
      </div>
    </div>
  );
}
