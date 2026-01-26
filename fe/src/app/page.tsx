import FestivalCard from '@/component/home/FestivalCardComponent';
import MapComponent from '@/component/home/MapComponent';

export default function Home() {
  return (
    <>
      <div className="flex flex-row">
        <MapComponent />
        <FestivalCard />
      </div>
    </>
  );
}
