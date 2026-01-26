'use client';
import { useRouter } from 'next/navigation';
import SouthKoreaMap from './SouthKoreaSvgComponent';

interface MapComponentProps {
  selectedRegion?: string;
}

export default function MapComponent({ selectedRegion }: MapComponentProps) {
  const router = useRouter();

  const handleRegionClick = (region: string) => {
    router.push(`/region/${region}`, { scroll: false });
  };
  return (
    <div className="max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl">
      <div className="p-8 pb-6">
        <p className="text-sm text-gray-600 mb-2">대한민국 방방곡곡</p>
        <h1 className="text-4xl font-bold text-gray-900 mb-6">지역별 축제 지도</h1>

        <p className="text-gray-700 font-medium whitespace-pre-wrap">
          지도를 클릭하여 지역별 축제를 확인하세요.
        </p>
      </div>
      <div className="w-full h-auto p-4">
        <SouthKoreaMap onRegionClick={handleRegionClick} selectedRegion={selectedRegion} />
      </div>
    </div>
  );
}
