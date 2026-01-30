'use client';

import { useRouter } from 'next/navigation';
import FestivalBadge from '../main/FestivalBadge';

export default function FestivalCard() {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/festival/1`); // [TODO] API 연동 시 동적 id로 변경 필요
  };

  return (
    <div
      onClick={handleClick}
      className="flex cursor-pointer justify-between rounded-xl bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold">얼음나라화천 산천어축제</h3>

        <p className="text-xs text-gray-600">
          기간 <br />
          2026.01.10. ~ 2026.02.01.
        </p>

        <p className="text-xs text-gray-600">
          장소 <br />
          강원특별자치도 화천군
        </p>
      </div>

      <div className="relative h-[84px] w-[64px] rounded-lg bg-gray-200">
        <FestivalBadge />
      </div>
    </div>
  );
}
