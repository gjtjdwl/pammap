import { useMapStore } from '@/store/useMapStore';
import { useState, useRef } from 'react';
import { X } from 'lucide-react';
import BottomSheet, { BottomSheetRef } from '@/components/common/BottomSheet';

import PlaceList from './bottomSheetContent/PlaceList';
import PlaceDetail from './bottomSheetContent/PlaceDetail';
import RouteNavigation from './bottomSheetContent/NavigationDetail';
import SearchList from './bottomSheetContent/SearchList';
import ZoneBoothList from './bottomSheetContent/ZoneBoothList';

export default function MapSideListBar() {
  const {
    selectedPlace,
    setSelectedPlace,
    selectedCategory,
    setSelectedCategory,
    navigation,
    setNavigation,
    searchKeyword,
    setSearchKeyword,
    selectedZoneId,
    setSelectedZoneId,
  } = useMapStore();

  const sheetRef = useRef<BottomSheetRef>(null);

  // 뷰 모드 우선순위 결정
  const viewMode = navigation
    ? 'NAV'
    : selectedPlace
      ? 'DETAIL'
      : searchKeyword
        ? 'SEARCH'
        : selectedZoneId
          ? 'ZONE'
          : selectedCategory
            ? 'LIST'
            : null;

  const [isOpen, setIsOpen] = useState(false);
  const [prevViewMode, setPrevViewMode] = useState(viewMode);
  // 애니메이션 중에도 컨텐츠를 유지하기 위한 상태
  const [contentMode, setContentMode] = useState(viewMode);

  // 뷰 모드 변경 시 열림/닫힘 상태 동기화 및 컨텐츠 모드 업데이트
  if (viewMode !== prevViewMode) {
    setPrevViewMode(viewMode);
    setIsOpen(!!viewMode);
    if (viewMode) {
      setContentMode(viewMode);
    }
  }

  const handleClose = () => {
    setIsOpen(false);
    // 닫힘 애니메이션 후 상태 초기화
    setTimeout(() => {
      setSelectedPlace(null);
      setSelectedCategory(null);
      setNavigation(null);
      setSearchKeyword('');
      setSelectedZoneId(null);
      // 완전히 닫힌 후에 contentMode 초기화 (선택사항, 안 해도 됨)
    }, 300);
  };

  // 모드별 초기 스냅 높이
  const getInitialSnap = () => {
    if (contentMode === 'NAV') return 0.25;
    return 0.5;
  };

  return (
    <BottomSheet
      ref={sheetRef}
      isOpen={isOpen}
      onClose={handleClose}
      snapPoints={[0.25, 0.5, 1]}
      initialSnap={getInitialSnap()}
      // key를 contentMode로 변경하여 닫힐 때 리마운트 방지
      key={contentMode}
    >
      <div className="flex-1 overflow-y-auto px-4 pb-4 bg-white relative">
        <div className="absolute top-3 right-4 z-50">
          <button
            onClick={handleClose}
            className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {contentMode === 'NAV' && <RouteNavigation />}

        {/* '자세히' 버튼 클릭 시 Ref를 통해 즉시 100%로 확장 */}
        {contentMode === 'DETAIL' && <PlaceDetail onExpand={() => sheetRef.current?.snapTo(1)} />}

        {contentMode === 'LIST' && <PlaceList />}
        {contentMode === 'SEARCH' && <SearchList />}
        {contentMode === 'ZONE' && <ZoneBoothList />}
      </div>
    </BottomSheet>
  );
}
