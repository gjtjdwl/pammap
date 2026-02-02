'use client';

import MapCategoryList from './MapCategoryList';
import MapItem from './MapItem';
//import MapSideBar from './MapSideBar';
import MapSideListBar from './MapSideListBar';

interface MapTabProps {
  festivalId: string;
}

export default function MapTab({ festivalId }: MapTabProps) {
  return (
    <div>
      <MapCategoryList />
      <MapItem festivalId={festivalId} />
      <MapSideListBar />
    </div>
  );
}
