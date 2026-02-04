'use client';

import { ChevronDown } from 'lucide-react';

interface FilterButtonProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  opened?: boolean;
}

export default function FilterButton({
  label,
  selected = false,
  opened = false,
  onClick,
}: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={[
        'flex items-center gap-1 rounded-full border px-4 py-2 text-sm transition',
        selected
          ? 'border-blue-500 bg-blue-50 text-blue-600'
          : 'border-gray-200 bg-white text-gray-700',
      ].join(' ')}
    >
      <span>{label}</span>
      <ChevronDown
        size={16}
        strokeWidth={2.5}
        className={['transition-transform', opened ? 'rotate-180' : 'rotate-0'].join(' ')}
      />
    </button>
  );
}
