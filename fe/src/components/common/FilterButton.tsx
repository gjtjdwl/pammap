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
      className="flex items-center justify-center gap-1 rounded-full border border-gray-100 bg-white px-4.5 py-2.5 text-xs text-gray-700 shadow-[0_1px_2px_0_rgba(0,0,0,0.03)] transition"
    >
      <span>{label}</span>
      <ChevronDown
        size={16}
        strokeWidth={2.5}
        className={['transition-transform text-gray-700', opened ? 'rotate-180' : 'rotate-0'].join(
          ' ',
        )}
      />
    </button>
  );
}
