// fe/src/app/festival/[id]/page.tsx - 축제 메인(지도 페이지)
import MapTab from '@/components/festival/map/MapTab';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function MapPage({ params }: Props) {
  const { id } = await params; // 동적 파라미터 id 추출

  return (
    <div className="w-full h-1[00dvh]">
      {/* festivalId를 MapTab에 전달하여 지도띄우기 */}
      <MapTab festivalId={id} />
    </div>
  );
}
