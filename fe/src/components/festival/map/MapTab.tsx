'use client';

import MapItem from './MapItem';

interface MapTabProps {
  festivalId: string;
}

export default function MapTab({ festivalId }: MapTabProps) {
  return (
    <div>
      <MapItem festivalId={festivalId} />
    </div>
  );
}
