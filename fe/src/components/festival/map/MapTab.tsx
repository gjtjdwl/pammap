'use client';

import MapItem from './MapItem';
//import MapSideBar from './MapSideBar';
import MapSideListBar from './MapSideListBar';

interface MapTabProps {
  festivalId: string;
}

export default function MapTab({ festivalId }: MapTabProps) {
  return (
    <div className="h-full">
      <MapItem festivalId={festivalId} />
      <MapSideListBar />
    </div>
  );
}
