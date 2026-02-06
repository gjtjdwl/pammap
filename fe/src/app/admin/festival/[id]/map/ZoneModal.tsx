import { useState, useEffect, useRef } from 'react';
import { X, Plus, Pipette } from 'lucide-react';

interface ZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, description: string, color: string) => void;
  initialData?: { name: string; description: string; color: string } | null;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#0ea5e9', '#3b82f6'];

export default function ZoneModal({ isOpen, onClose, onSave, initialData }: ZoneModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            setName(initialData.name);
            setDescription(initialData.description);
            setColor(initialData.color);
        } else {
            setName('');
            setDescription('');
            setColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
        }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isCustomColor = !COLORS.includes(color);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{initialData ? '구역 수정' : '새 구역 추가'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">구역 이름</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="예: 먹거리 존"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">설명 (선택)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none h-24"
              placeholder="구역에 대한 설명을 입력하세요."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">색상</label>
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-gray-800 scale-110 shadow-sm' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}

              {/* 커스텀 색상 버튼 */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => colorInputRef.current?.click()}
                  className={`w-8 h-8 rounded-full border-2 border-dashed transition-transform hover:scale-110 flex items-center justify-center ${isCustomColor ? 'border-gray-800 scale-110 shadow-sm' : 'border-gray-300 hover:border-gray-400'}`}
                  style={isCustomColor ? { backgroundColor: color } : undefined}
                  title="커스텀 색상 선택"
                >
                  {!isCustomColor && <Plus size={14} className="text-gray-400" />}
                </button>
                <input
                  ref={colorInputRef}
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="absolute inset-0 w-0 h-0 opacity-0 pointer-events-none"
                />
              </div>
            </div>

            {/* 현재 선택 색상 미리보기 */}
            <div className="mt-3 flex items-center gap-2">
              <div
                className="w-5 h-5 rounded border border-gray-200"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs text-gray-500 font-mono uppercase">{color}</span>
              {isCustomColor && (
                <span className="text-xs text-indigo-500 flex items-center gap-0.5">
                  <Pipette size={10} />
                  커스텀
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 flex justify-end gap-2 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-200"
          >
            취소
          </button>
          <button
            onClick={() => {
                if (!name.trim()) return alert('구역 이름을 입력해주세요.');
                onSave(name, description, color);
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-sm"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
}
