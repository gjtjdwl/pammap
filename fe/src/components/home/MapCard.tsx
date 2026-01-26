'use client';
import { useRouter } from 'next/navigation';
import SouthKoreaMap from './SouthKoreaMap';

interface MapCardProps {
  selectedRegion?: string;
}

export default function MapCard({ selectedRegion }: MapCardProps) {
  const router = useRouter();

  const handleRegionClick = (region: string) => {
    router.push(`/region/${region}`, { scroll: false });
  };
  return (
    <div className="w-full h-auto p-4">
      <SouthKoreaMap onRegionClick={handleRegionClick} selectedRegion={selectedRegion} />
    </div>
  );
}
