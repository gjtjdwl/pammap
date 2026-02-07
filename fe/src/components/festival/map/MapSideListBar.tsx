import { useMapStore } from '@/store/useMapStore';
import { useState } from 'react';
import { X } from 'lucide-react';
import BottomSheet from '@/components/common/BottomSheet';

import PlaceList from './sheetContent/PlaceList';
import PlaceDetail from './sheetContent/PlaceDetail';
import RouteNavigation from './sheetContent/NavigationDetail';
import SearchList from './sheetContent/SearchList';
import ZoneBoothList from './sheetContent/ZoneBoothList';

export default function MapSideListBar() {
  const {
    selectedPlace,
    setSelectedPlace,
    selectedCategory,
    setSelectedCategory,
    navigation,
    setNavigation,
    searchKeyword, // store에서 가져옴
    setSearchKeyword,
    selectedZoneId,
    setSelectedZoneId,
  } = useMapStore();

  // 뷰 모드 결정 (Nav > Detail > List 순서)
  const viewMode = navigation
    ? 'NAV'
    : selectedPlace // [수정] 상세 정보(DETAIL)가 검색(SEARCH)보다 우선
      ? 'DETAIL'
      : searchKeyword
        ? 'SEARCH'
        : selectedZoneId // [Add] Zone Mode
          ? 'ZONE'
          : selectedCategory
            ? 'LIST'
            : null;

  const [isOpen, setIsOpen] = useState(false);
  const [prevViewMode, setPrevViewMode] = useState(viewMode);

  // 모드가 바뀔 때마다 시트 열림 상태 동기화 (Render Phase Update)
  // useEffect 대신 렌더링 도중 상태를 업데이트하여 cascading render 방지
  if (viewMode !== prevViewMode) {
    setPrevViewMode(viewMode);
    if (viewMode) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  // 닫기 핸들러
  const handleClose = () => {
    setIsOpen(false);
    // 애니메이션이 끝난 후 상태 초기화 (0.3초 딜레이)
    // 애니메이션이 끝난 후 상태 초기화 (0.3초 딜레이)
    setTimeout(() => {
      setSelectedPlace(null);
      setSelectedCategory(null);
      setNavigation(null);
      setSearchKeyword('');
      setSelectedZoneId(null);
    }, 300);
  };

  // 모드별 초기 스냅 포인트 설정
  const getInitialSnap = () => {
    if (viewMode === 'NAV') return 0.25; // 길안내: 작게
    return 0.5; // 그 외: 중간
  };

  const [snap, setSnap] = useState<number | string | null>(getInitialSnap());

  // viewMode가 변경될 때 snap 상태 초기화
  if (viewMode !== prevViewMode) {
    setPrevViewMode(viewMode);
    setSnap(getInitialSnap()); // 모드 변경 시 초기 스냅값으로 리셋
    if (viewMode) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      snapPoints={[0.25, 0.5, 1]}
      initialSnap={getInitialSnap()}
      snap={snap}
      onSnapChange={setSnap}
      // 모드가 바뀔 때마다 시트 상태를 재설정하기 위해 key 사용
      key={viewMode}
    >
      <div className="flex-1 overflow-y-auto px-4 pb-4 bg-white relative">
        {/* 우측 상단 닫기 버튼 */}
        <div className="absolute top-3 right-4 z-50">
          <button
            onClick={handleClose}
            className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 조건부 렌더링 */}
        {viewMode === 'NAV' && <RouteNavigation />}
        {viewMode === 'DETAIL' && <PlaceDetail onExpand={() => setSnap(1)} />}
        {viewMode === 'LIST' && <PlaceList />}
        {viewMode === 'SEARCH' && <SearchList />}
        {viewMode === 'ZONE' && <ZoneBoothList />}
      </div>
    </BottomSheet>
  );
}
