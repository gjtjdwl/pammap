'use client';

import MapItem from './MapItem';
import MapSideBar from './MapSideBar';
import { mapapi } from '@/api/mapApi';
import { useEffect, useState } from 'react';
interface MapTabProps {
  festivalId: string;
}

export default function MapTab({ festivalId }: MapTabProps) {
  return (
    <div>
      <MapItem festivalId={festivalId} />
      <MapSideBar />
    </div>
  );
}
