'use client';

interface FilterButtonProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
}

export default function FilterButton({ label, selected = false, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 rounded-full border px-4 py-2 text-sm transition
        ${
          selected
            ? 'border-blue-500 bg-blue-50 text-blue-600'
            : 'border-gray-200 bg-white text-gray-700'
        }
      `}
    >
      {label}
      <span className="text-xs">▼</span>
    </button>
  );
}
