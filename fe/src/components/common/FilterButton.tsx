'use client';

import { ChevronDown } from 'lucide-react';
import { GRAY } from '@/utils/colors';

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
      className="flex items-center justify-center gap-1 rounded-full border bg-white px-4.5 py-2.5 text-xs transition"
      style={{
        borderColor: GRAY[100],
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        color: GRAY[700],
      }}
    >
      <span>{label}</span>
      <ChevronDown
        size={16}
        strokeWidth={2.5}
        color={GRAY[700]}
        className={['transition-transform', opened ? 'rotate-180' : 'rotate-0'].join(' ')}
      />
    </button>
  );
}
