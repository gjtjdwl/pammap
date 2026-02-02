'use client';

import MapCategoryList from './MapCategoryList';
import MapItem from './MapItem';
import MapSideBar from './MapSideBar';

interface MapTabProps {
  festivalId: string;
}

export default function MapTab({ festivalId }: MapTabProps) {
  return (
    <div>
      <MapCategoryList />
      <MapItem festivalId={festivalId} />
      <MapSideBar />
    </div>
  );
}
