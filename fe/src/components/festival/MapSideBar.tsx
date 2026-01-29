interface MapSidebarProps {
  selectedPlace: any | null;
  onClose: () => void;
}

export default function MapSidebar({ selectedPlace, onClose }: MapSidebarProps) {
  // UI 렌더링 로직만 남김

  {
    /* 사이드바 UI */
  }
  return (
    <div
      className={`
                absolute z-[1000] bg-white shadow-2xl transition-transform duration-300 ease-in-out
                bottom-0 left-0 w-full rounded-t-2xl
                ${selectedPlace ? 'translate-y-0' : 'translate-y-full'} 
                ${!selectedPlace ? '' : 'h-auto max-h-[45%]'}

                md:top-0 md:left-0 md:h-full md:w-80 md:rounded-none md:rounded-r-xl
                md:max-h-full
                ${selectedPlace ? 'md:translate-x-0 md:translate-y-0' : 'md:-translate-x-full md:translate-y-0'}
            `}
    >
      {selectedPlace && (
        <div className="flex flex-col h-full">
          <div className="h-24 bg-blue-500 flex items-center justify-center relative shrink-0">
            <span className="text-4xl filter drop-shadow-md">
              {selectedPlace.category.includes('낚시')
                ? '🎣'
                : selectedPlace.category.includes('화장실')
                  ? '🚽'
                  : selectedPlace.category.includes('매점')
                    ? '🏪'
                    : '📍'}
            </span>
            <button
              onClick={() => onClose()}
              className="absolute top-3 right-3 bg-black/20 hover:bg-black/30 text-white rounded-full p-1 transition"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div className="p-5 overflow-y-auto flex-1">
            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded mb-2">
              {selectedPlace.category}
            </span>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">{selectedPlace.name}</h2>
            <p className="text-gray-500 text-sm mb-4">강원도 화천군 산천어축제장 내</p>

            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-6 text-center mr-2">🕒</span>
                <span>운영시간: 09:00 - 18:00</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-6 text-center mr-2">📞</span>
                <span>문의: 1688-3005</span>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-100 bg-white shrink-0">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow transition flex items-center justify-center gap-2">
              <span>🚀</span> 길찾기 시작
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
