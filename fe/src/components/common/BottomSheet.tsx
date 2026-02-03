'use client';

import { useEffect, ReactNode, useState } from 'react';
import { Drawer } from 'vaul';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  snapPoints?: number[]; // [0.25, 0.5, 1] 등 커스텀 가능하게
  initialSnap?: number; // 열릴 때 초기 높이
  title?: string; // 접근성용 타이틀
}

export default function BottomSheet({
  isOpen,
  onClose,
  children,
  snapPoints = [0.25, 0.5, 1],
  initialSnap = 0.5,
  title = '상세 정보',
}: BottomSheetProps) {
  const [snap, setSnap] = useState<number | string | null>(initialSnap);

  // 열릴 때마다 스냅 위치 초기화 (선택사항)
  useEffect(() => {
    if (isOpen) {
      setSnap(initialSnap);
    }
  }, [isOpen, initialSnap]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        document.body.style.pointerEvents = 'auto';
        // 혹시 모를 vaul-wrapper 등에도 적용 (필요 시)
        const wrapper = document.querySelector('[data-vaul-drawer-wrapper]');
        if (wrapper instanceof HTMLElement) {
          wrapper.style.pointerEvents = 'auto';
        }
      }, 100); // 0.1초 딜레이

      return () => {
        clearTimeout(timer);
        // 닫힐 때는 원래대로 돌려놓음 (선택사항, 보통 vaul이 알아서 함)
        document.body.style.pointerEvents = '';
      };
    }
  }, [isOpen]);
  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      modal={false}
      snapPoints={snapPoints}
      activeSnapPoint={snap}
      setActiveSnapPoint={setSnap}
      dismissible={false} // 드래그로 닫기 방지 (지도 앱 스타일)
    >
      <Drawer.Portal>
        <Drawer.Content
          className="fixed bottom-0 left-0 right-0 z-[1000] flex flex-col bg-white rounded-t-[20px] shadow-[0_-5px_20px_rgba(0,0,0,0.1)] focus:outline-none"
          style={{ height: '100vh', maxHeight: '96%', pointerEvents: 'auto' }}
        >
          {/* 접근성 타이틀 */}
          <Drawer.Title className="sr-only">{title}</Drawer.Title>
          <Drawer.Description className="sr-only">상세 내용입니다.</Drawer.Description>

          {/* 공통 드래그 핸들 */}
          <div className="w-full py-3 flex justify-center cursor-grab active:cursor-grabbing touch-none shrink-0">
            <div className="h-1.5 w-12 rounded-full bg-gray-300" />
          </div>

          {/* 실제 컨텐츠가 들어갈 곳 */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 bg-white">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
