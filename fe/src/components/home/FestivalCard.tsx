'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface FestivalProps {
  data?: {
    title: string;
    description: string;
    location: string;
    period: string;
    temp: string;
    programs: string[];
    imgSrc: string;
  };
}

export default function FestivalCard({ data }: FestivalProps) {
  const router = useRouter();

  if (!data) {
    return (
      <div className="max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl h-full flex items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">🗺️</h1>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">지역을 선택해주세요</h2>
          <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
            왼쪽 지도에서 원하는 지역을 클릭하면{'\n'}
            해당 지역의 대표 축제 정보를 확인할 수 있습니다
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl">
      <button
        onClick={() => router.push('/')}
        className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 transition-colors z-10"
        aria-label="닫기"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      {/* Header */}
      <div className="p-8 pb-6">
        <p className="text-sm text-gray-600 mb-2">{data.description}</p>
        <h1 className="text-4xl font-bold text-gray-900 mb-6">{data.title}</h1>

        <div className="flex gap-3 mb-4">
          <span className="bg-pink-500 text-white px-6 py-2 rounded-full text-sm font-medium">
            {data.location}
          </span>
          <span className="border-2 border-gray-300 px-4 py-2 rounded-full text-sm flex items-center gap-2">
            <span className="text-gray-700">{data.temp}</span>
          </span>
        </div>

        <p className="text-gray-700 font-medium">{data.period}</p>
      </div>

      {/* Image */}
      <div className="relative h-64 bg-gradient-to-br">
        <Image
          src={data.imgSrc || '/defaultImg.png'}
          alt={data.title || '축제 이미지'}
          className="object-contain p-4"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      {/* Programs */}
      <div className="p-8">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-bold text-gray-900">주요 프로그램</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {data.programs.map((program, index) => (
            <button
              key={index}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-700 hover:border-pink-500 hover:text-pink-500 transition-colors text-left"
            >
              {program}
            </button>
          ))}
        </div>

        {/* Button */}
        <button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 rounded-lg transition-colors">
          축제 상세 정보 이동
        </button>
      </div>
    </div>
  );
}
