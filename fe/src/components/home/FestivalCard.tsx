'use client';
import Image from 'next/image';
import { FestivalData } from '@/data/festivalData';
import { useRouter } from 'next/navigation';

interface FestivalCardProps {
  data?: FestivalData;
}

export default function FestivalCard({ data }: FestivalCardProps) {
  const router = useRouter();
  const handleFestivalClick = () => {
    router.push(`/festival/${data?.id}`);
  };
  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white border-2 border-dashed border-gray-200 rounded-3xl p-12 text-center shadow-inner min-h-[550px]">
        <div className="text-7xl mb-6 grayscale opacity-30">📍</div>
        <h3 className="text-2xl font-bold text-gray-400">어디로 떠나볼까요?</h3>
        <p className="text-gray-400 mt-4 leading-relaxed">
          왼쪽 지도에서 축제 지역을 선택하시면
          <br />
          실시간 날씨와 상세 일정을 확인할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl h-full flex flex-col">
      {/* 제목 */}
      <div className="p-8 pb-6 flex-1 flex flex-col">
        <div>
          <span className="bg-blue-100 text-blue-600 px-4 py-1.5 rounded-full text-sm font-bold">
            {data.region}
          </span>
          <h1 className="text-4xl font-bold text-gray-900 mt-4 mb-2">{data.title}</h1>
          <p className="text-sm text-gray-600 mb-6">{data.description}</p>
          {/* 날씨 */}
          <div className="flex gap-3 mb-4">
            <button className="bg-pink-500 text-white px-6 py-2 rounded-xl font-bold">
              진행 중
            </button>
            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl flex items-center gap-2 font-semibold border border-blue-100 text-sm">
              <span>☀️ {data.temp}</span>
            </div>
          </div>
        </div>

        {/* 날짜, 위치 */}
        <div className="p-6 bg-gray-50 rounded-2xl space-y-3 shadow-inner">
          <p className="flex items-center gap-3 text-gray-700">
            <span className="text-lg">📅</span>
            <span className="font-semibold text-sm lg:text-base text-gray-900 leading-none flex items-center h-full">
              {data.period}
            </span>
          </p>
          <p className="flex items-center gap-3 text-gray-700">
            <span className="text-lg">📍</span>
            <span className="font-semibold text-sm lg:text-base text-gray-900 leading-none flex items-center h-full">
              {data.location}
            </span>
          </p>
        </div>

        {/* Image */}
        <div className="relative h-64 bg-gradient-to-br mt-4 flex-grow-0 shrink-0">
          <Image
            src={data.imgSrc || '/defaultImg.png'}
            alt={data.title || '축제 이미지'}
            className="object-contain p-4"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>

        {/* Button */}
        <div className="mt-auto pt-4">
          <button
            onClick={handleFestivalClick}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl text-xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3"
          >
            축제 정보 바로가기 <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
