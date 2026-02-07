import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMapStore } from '@/store/useMapStore';
import { fetchBooth } from '@/api/boothApi';
import useNavigation from '@/hooks/useNavigation';
import { Booth } from '@/types/booth';

export default function PlaceDetail() {
  const params = useParams();
  const festivalId = params?.id as string;
  const { selectedPlace } = useMapStore();
  const { navigateDirectly } = useNavigation();
  const [boothDetail, setBoothDetail] = useState<Booth | null>(null);

  useEffect(() => {
    const loadBoothDetail = async () => {
      if (selectedPlace?.id && festivalId) {
        // selectedPlace가 부스(BOOTH)인 경우에만 fetch하도록 조건 추가 가능
        // 현재는 상세화면이 부스 위주라 가정하고 호출
        const data = await fetchBooth(festivalId, Number(selectedPlace.id));
        setBoothDetail(data);
      }
    };

    loadBoothDetail();
  }, [festivalId, selectedPlace]);

  if (!selectedPlace) return null;

  // 데이터가 로딩 중이거나 없을 때는 selectedPlace 기본 정보 보여주기 (Fallback)
  const name = boothDetail?.boothName || selectedPlace.name;
  const description = boothDetail?.description || selectedPlace.content;
  const isTimeValid =
    boothDetail?.openTime &&
    boothDetail?.closeTime &&
    boothDetail.openTime !== '미정' &&
    boothDetail.closeTime !== '미정';

  const timeString = isTimeValid
    ? `${boothDetail!.openTime.slice(0, 5)} - ${boothDetail!.closeTime.slice(0, 5)}`
    : '09:00 - 18:00';

  return (
    <div className="flex flex-col h-full pt-2">
      <div className="mb-4 pr-10">
        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded mb-2">
          {selectedPlace.category}
        </span>
        <h2 className="text-2xl font-bold text-gray-900 leading-tight">{name}</h2>
      </div>

      <div className="space-y-4">
        <p className="text-gray-600 text-sm">{description}</p>

        {/* 길찾기 버튼 (구분선 위로 이동) */}
        <button
          onClick={() => navigateDirectly(selectedPlace)}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
        >
          길찾기
        </button>

        <div className="py-4 border-t border-gray-100">
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <span className="w-6 mr-2">🕒</span>
            <span>{timeString}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
