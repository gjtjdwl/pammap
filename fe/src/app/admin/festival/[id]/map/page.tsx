'use client';

import React, { useState, useEffect, useRef, useCallback, use } from 'react';
import { Box, Grid, Typography, Paper, Stack } from '@mui/material';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronRight,
  Upload,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Search,
  Plus,
  MapPin,
  RotateCcw,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { ImagePoint, MapPoint } from '@/types/adminMap';
import api from '@/api/axios';
import { ZoneDataType } from '@/data/mapData';

// --- 타입 ---
interface Zone {
  id: string;
  name: string;
  description: string;
  color: string;
  imagePoints: ImagePoint[];
  mapPoints: MapPoint[];
}

interface MapEditorPageProps {
  params: Promise<{ id: string }>;
}

interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

const STEPS = ['기준점 매핑', '존 등록'];

// 주요 지역 좌표 매핑
const REGION_COORDS: Record<string, { lat: number; lng: number; zoom: number }> = {
  서울: { lat: 37.5665, lng: 126.978, zoom: 12 },
  부산: { lat: 35.1796, lng: 129.0756, zoom: 12 },
  대구: { lat: 35.8714, lng: 128.6014, zoom: 12 },
  인천: { lat: 37.4563, lng: 126.7052, zoom: 12 },
  광주: { lat: 35.1595, lng: 126.8526, zoom: 12 },
  대전: { lat: 36.3504, lng: 127.3845, zoom: 12 },
  울산: { lat: 35.5384, lng: 129.3114, zoom: 12 },
  세종: { lat: 36.48, lng: 127.2589, zoom: 12 },
  경기: { lat: 37.4138, lng: 127.5183, zoom: 10 },
  강원: { lat: 37.8228, lng: 128.1555, zoom: 10 },
  충북: { lat: 36.6357, lng: 127.4912, zoom: 10 },
  충남: { lat: 36.5184, lng: 126.8, zoom: 10 },
  전북: { lat: 35.7175, lng: 127.153, zoom: 10 },
  전남: { lat: 34.8679, lng: 126.991, zoom: 10 },
  경북: { lat: 36.4919, lng: 128.8889, zoom: 10 },
  경남: { lat: 35.4606, lng: 128.2132, zoom: 10 },
  제주: { lat: 33.4996, lng: 126.5312, zoom: 11 },
  춘천: { lat: 37.8813, lng: 127.7298, zoom: 13 },
  원주: { lat: 37.3422, lng: 127.9202, zoom: 13 },
  강릉: { lat: 37.7519, lng: 128.8761, zoom: 13 },
  속초: { lat: 38.207, lng: 128.5918, zoom: 13 },
  수원: { lat: 37.2636, lng: 127.0286, zoom: 13 },
  성남: { lat: 37.4201, lng: 127.1265, zoom: 13 },
  고양: { lat: 37.6584, lng: 126.832, zoom: 13 },
  용인: { lat: 37.2411, lng: 127.1776, zoom: 13 },
  청주: { lat: 36.6424, lng: 127.489, zoom: 13 },
  천안: { lat: 36.8151, lng: 127.1139, zoom: 13 },
  전주: { lat: 35.8242, lng: 127.148, zoom: 13 },
  포항: { lat: 36.019, lng: 129.3435, zoom: 13 },
  창원: { lat: 35.2281, lng: 128.6812, zoom: 13 },
  김해: { lat: 35.2285, lng: 128.8894, zoom: 13 },
  제주시: { lat: 33.4996, lng: 126.5312, zoom: 13 },
  서귀포: { lat: 33.2541, lng: 126.56, zoom: 13 },
};

const ZONE_COLORS = [
  '#3b82f6',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
];

// --- 좌표 변환 유틸 (순수 함수) ---
function computeImageToMap(
  imagePoint: ImagePoint,
  srcPts: ImagePoint[],
  dstPts: MapPoint[],
): MapPoint | null {
  if (srcPts.length < 3 || dstPts.length < 3) return null;
  const x = imagePoint.x,
    y = imagePoint.y;
  const x1 = srcPts[0].x,
    y1 = srcPts[0].y;
  const x2 = srcPts[1].x,
    y2 = srcPts[1].y;
  const x3 = srcPts[2].x,
    y3 = srcPts[2].y;
  const lat1 = dstPts[0].lat,
    lng1 = dstPts[0].lng;
  const lat2 = dstPts[1].lat,
    lng2 = dstPts[1].lng;
  const lat3 = dstPts[2].lat,
    lng3 = dstPts[2].lng;
  const det = (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
  if (Math.abs(det) < 1e-10) return null;
  const a = ((lat1 - lat3) * (y2 - y3) - (lat2 - lat3) * (y1 - y3)) / det;
  const b = ((x1 - x3) * (lat2 - lat3) - (x2 - x3) * (lat1 - lat3)) / det;
  const c = lat3 - a * x3 - b * y3;
  const d = ((lng1 - lng3) * (y2 - y3) - (lng2 - lng3) * (y1 - y3)) / det;
  const e = ((x1 - x3) * (lng2 - lng3) - (x2 - x3) * (lng1 - lng3)) / det;
  const f = lng3 - d * x3 - e * y3;
  return { lat: a * x + b * y + c, lng: d * x + e * y + f };
}

function computeMapToImage(
  mapPoint: MapPoint,
  srcPts: ImagePoint[],
  dstPts: MapPoint[],
): ImagePoint | null {
  if (srcPts.length < 3 || dstPts.length < 3) return null;
  const x1 = srcPts[0].x,
    y1 = srcPts[0].y;
  const x2 = srcPts[1].x,
    y2 = srcPts[1].y;
  const x3 = srcPts[2].x,
    y3 = srcPts[2].y;
  const lat1 = dstPts[0].lat,
    lng1 = dstPts[0].lng;
  const lat2 = dstPts[1].lat,
    lng2 = dstPts[1].lng;
  const lat3 = dstPts[2].lat,
    lng3 = dstPts[2].lng;
  const det = (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
  if (Math.abs(det) < 1e-10) return null;
  const a = ((lat1 - lat3) * (y2 - y3) - (lat2 - lat3) * (y1 - y3)) / det;
  const b = ((x1 - x3) * (lat2 - lat3) - (x2 - x3) * (lat1 - lat3)) / det;
  const c = lat3 - a * x3 - b * y3;
  const d = ((lng1 - lng3) * (y2 - y3) - (lng2 - lng3) * (y1 - y3)) / det;
  const ee = ((x1 - x3) * (lng2 - lng3) - (x2 - x3) * (lng1 - lng3)) / det;
  const f = lng3 - d * x3 - ee * y3;
  // 역변환: lat, lng → x, y
  const affineDet = a * ee - b * d;
  if (Math.abs(affineDet) < 1e-10) return null;
  const imgX = (ee * (mapPoint.lat - c) - b * (mapPoint.lng - f)) / affineDet;
  const imgY = (a * (mapPoint.lng - f) - d * (mapPoint.lat - c)) / affineDet;
  return { x: imgX, y: imgY };
}

export default function MapEditorPage({ params }: MapEditorPageProps) {
  const { id: festivalId } = use(params);
  const router = useRouter();

  // 페이지 모드: list(존 관리) / editor(존 등록)
  const [mode, setMode] = useState<'list' | 'editor'>('list');

  // 단계 관리 (editor 모드)
  const [activeStep, setActiveStep] = useState(0);
  const activeStepRef = useRef(0);

  // 기준점 매핑
  const [mounted, setMounted] = useState(false);
  const [referenceMapPoints, setReferenceMapPoints] = useState<MapPoint[]>([]);
  const [referenceImagePoints, setReferenceImagePoints] = useState<ImagePoint[]>([]);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);

  // 존 등록 (editor)
  const [zones, setZones] = useState<Zone[]>([]);
  const [drawingPoints, setDrawingPoints] = useState<ImagePoint[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  // 존 관리 (list)
  const [savedZones, setSavedZones] = useState<ZoneDataType[]>([]);
  const [isLoadingZones, setIsLoadingZones] = useState(false);
  const [selectedSavedZoneId, setSelectedSavedZoneId] = useState<number | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // 검색
  const [searchQuery, setSearchQuery] = useState('');

  // 오버레이
  const [overlayOpacity, setOverlayOpacity] = useState(50);
  const overlayRef = useRef<naver.maps.GroundOverlay | null>(null);

  // UI 상태
  const [isSaving, setIsSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<{ success: boolean; message: string } | null>(null);

  // Refs
  const mapElement = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapPointCountRef = useRef(0);
  const markersRef = useRef<naver.maps.Marker[]>([]);
  const zonePolygonsRef = useRef<Map<string, naver.maps.Polygon>>(new Map());
  const drawingPolylineRef = useRef<naver.maps.Polyline | null>(null);
  const drawingMarkersRef = useRef<naver.maps.Marker[]>([]);
  const naverScriptLoaded = useRef(false);
  const savedZonePolygonsRef = useRef<Map<number, naver.maps.Polygon>>(new Map());
  const modeRef = useRef<'list' | 'editor'>('list');

  // Canvas zoom/pan
  const canvasTransformRef = useRef({ scale: 1, offsetX: 0, offsetY: 0 });
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0 });
  const panStartTransformRef = useRef({ scale: 1, offsetX: 0, offsetY: 0 });
  const mouseMovedRef = useRef(false);

  // Ref 동기화 (이벤트 리스너 클로저에서 최신 값 접근용)
  const referenceImagePointsRef = useRef<ImagePoint[]>([]);
  const referenceMapPointsRef = useRef<MapPoint[]>([]);
  const drawingPointsRef = useRef<ImagePoint[]>([]);
  const zonesRef = useRef<Zone[]>([]);
  const redrawCanvasRef = useRef<() => void>(() => {});

  useEffect(() => {
    activeStepRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    referenceImagePointsRef.current = referenceImagePoints;
  }, [referenceImagePoints]);

  useEffect(() => {
    referenceMapPointsRef.current = referenceMapPoints;
  }, [referenceMapPoints]);

  useEffect(() => {
    drawingPointsRef.current = drawingPoints;
  }, [drawingPoints]);

  // 지도 위 드로잉 폴리라인/마커 실시간 동기화
  useEffect(() => {
    if (!mapRef.current || activeStep !== 1) return;
    const map = mapRef.current;

    // 드로잉 포인트를 지도 좌표로 변환
    const mapPoints = drawingPoints
      .map((p) => computeImageToMap(p, referenceImagePoints, referenceMapPoints))
      .filter((p): p is MapPoint => p !== null);

    // 폴리라인 업데이트
    if (mapPoints.length >= 2) {
      const path = mapPoints.map((p) => new naver.maps.LatLng(p.lat, p.lng));
      if (drawingPolylineRef.current) {
        drawingPolylineRef.current.setPath(path);
      } else {
        drawingPolylineRef.current = new naver.maps.Polyline({
          map,
          path,
          strokeColor: '#6366f1',
          strokeWeight: 2,
          strokeStyle: 'shortdash',
          strokeOpacity: 0.8,
        });
      }
    } else if (drawingPolylineRef.current) {
      drawingPolylineRef.current.setMap(null);
      drawingPolylineRef.current = null;
    }

    // 마커 업데이트 (점 개수 동기화)
    // 기존 마커 제거
    drawingMarkersRef.current.forEach((m) => m.setMap(null));
    drawingMarkersRef.current = [];

    mapPoints.forEach((p) => {
      const marker = new naver.maps.Marker({
        position: new naver.maps.LatLng(p.lat, p.lng),
        map,
        icon: {
          content: `<div style="width:10px;height:10px;background:#6366f1;border:2px solid white;border-radius:50%;box-shadow:0 1px 3px rgba(0,0,0,0.3);"></div>`,
          anchor: new naver.maps.Point(5, 5),
        },
      });
      drawingMarkersRef.current.push(marker);
    });

    return () => {
      // cleanup은 drawingPoints 변경 시 자동으로 재실행
    };
  }, [drawingPoints, activeStep, referenceImagePoints, referenceMapPoints]);

  useEffect(() => {
    zonesRef.current = zones;
  }, [zones]);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // --- 서버 존 목록 조회 ---
  const fetchSavedZones = useCallback(async () => {
    setIsLoadingZones(true);
    try {
      const response = await api.get<ApiResponse<ZoneDataType[]>>(
        `/festivals/${festivalId}/map/zones`,
      );
      setSavedZones(response.data.data || []);
    } catch {
      setSavedZones([]);
    } finally {
      setIsLoadingZones(false);
    }
  }, [festivalId]);

  useEffect(() => {
    fetchSavedZones();
  }, [fetchSavedZones]);

  // --- 점들을 중심 기준 각도순으로 정렬 (나비 모양 방지) ---
  const sortSpotsByAngle = (spots: { latitude: number; longitude: number }[]) => {
    const cx = spots.reduce((s, p) => s + p.longitude, 0) / spots.length;
    const cy = spots.reduce((s, p) => s + p.latitude, 0) / spots.length;
    return [...spots].sort(
      (a, b) =>
        Math.atan2(a.latitude - cy, a.longitude - cx) -
        Math.atan2(b.latitude - cy, b.longitude - cx),
    );
  };

  // --- list 모드: 저장된 존 폴리곤 표시 + 지도 자동 이동 ---
  useEffect(() => {
    if (!mapReady || !mapRef.current || mode !== 'list') return;

    // 기존 폴리곤 제거
    savedZonePolygonsRef.current.forEach((p) => p.setMap(null));
    savedZonePolygonsRef.current.clear();

    if (savedZones.length === 0) return;

    const allLatLngs: naver.maps.LatLng[] = [];

    savedZones.forEach((zone, index) => {
      if (!zone.spotList || zone.spotList.length < 3) return;

      const color = ZONE_COLORS[index % ZONE_COLORS.length];
      const sortedSpots = sortSpotsByAngle(zone.spotList);
      const path = sortedSpots.map((spot) => {
        const latlng = new naver.maps.LatLng(spot.latitude, spot.longitude);
        allLatLngs.push(latlng);
        return latlng;
      });

      const polygon = new naver.maps.Polygon({
        map: mapRef.current!,
        paths: [path],
        fillColor: color,
        fillOpacity: 0.2,
        strokeColor: color,
        strokeWeight: 1.5,
        clickable: true,
      });

      // 폴리곤 클릭 이벤트 리스너 추가
      naver.maps.Event.addListener(polygon, 'click', () => {
        handleSelectSavedZone(zone.id);
      });

      savedZonePolygonsRef.current.set(zone.id, polygon);
    });

    // 모든 존이 보이도록 지도 범위 조정
    if (allLatLngs.length > 0) {
      const bounds = new naver.maps.LatLngBounds(allLatLngs[0], allLatLngs[0]);
      allLatLngs.forEach((ll) => bounds.extend(ll));
      mapRef.current.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
    }
  }, [savedZones, mapReady, mode]);

  // --- 서버 존 삭제 ---
  const handleDeleteSavedZone = async (zoneId: number) => {
    if (!confirm('이 존을 삭제하시겠습니까?')) return;
    try {
      await api.delete(`/festivals/${festivalId}/map/zones`, {
        data: [{ zoneId }],
      });
      setSaveResult({ success: true, message: '존이 삭제되었습니다.' });
      fetchSavedZones();
    } catch {
      setSaveResult({ success: false, message: '존 삭제에 실패했습니다.' });
    }
  };

  const handleDeleteAllZones = async () => {
    if (!confirm('등록된 모든 존을 삭제하시겠습니까?')) return;
    try {
      await api.delete(`/festivals/${festivalId}/map/zones`, {
        data: savedZones.map((zone) => ({ zoneId: zone.id })),
      });
      setSaveResult({ success: true, message: '모든 존이 삭제되었습니다.' });
      fetchSavedZones();
    } catch {
      setSaveResult({ success: false, message: '존 삭제에 실패했습니다.' });
    }
  };

  // --- 좌표 변환 ---
  const transformImageToMap = useCallback(
    (imagePoint: ImagePoint): MapPoint | null => {
      return computeImageToMap(imagePoint, referenceImagePoints, referenceMapPoints);
    },
    [referenceImagePoints, referenceMapPoints],
  );

  // --- 네이버 지도 초기화 ---
  const initMap = useCallback(() => {
    if (mapRef.current) return; // 이미 초기화됨
    if (!mapElement.current || !window.naver?.maps) return;

    const initialMap = new naver.maps.Map(mapElement.current, {
      center: new naver.maps.LatLng(38.1085, 127.7085),
      zoom: 16,
    });
    mapRef.current = initialMap;
    setMapReady(true);

    naver.maps.Event.addListener(initialMap, 'click', (e: naver.maps.PointerEvent) => {
      if (modeRef.current !== 'editor') return;

      const coord = e.coord;

      if (activeStepRef.current === 0) {
        // Step 1: 기준점 매핑
        mapPointCountRef.current += 1;
        const markerNumber = mapPointCountRef.current;

        setReferenceMapPoints((prev) => [...prev, { lat: coord.y, lng: coord.x }]);

        const marker = new naver.maps.Marker({
          position: coord,
          map: initialMap,
          icon: {
            content: `<div style="background:#ef4444;color:#fff;padding:2px 8px;border-radius:4px;font-size:12px;font-weight:bold;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);">${markerNumber}</div>`,
            anchor: new naver.maps.Point(12, 12),
          },
        });
        markersRef.current.push(marker);
      } else if (activeStepRef.current === 1) {
        // Step 2: 지도 클릭으로 폴리곤 점 추가 (역변환으로 이미지 좌표 계산)
        const mapPoint: MapPoint = { lat: coord.y, lng: coord.x };
        const imagePoint = computeMapToImage(
          mapPoint,
          referenceImagePointsRef.current,
          referenceMapPointsRef.current,
        );
        if (imagePoint) {
          setDrawingPoints((prev) => [...prev, imagePoint]);
        }
      }
    });

    // 지도 우클릭: Step 2에서 폴리곤 완성
    naver.maps.Event.addListener(initialMap, 'rightclick', () => {
      if (modeRef.current !== 'editor' || activeStepRef.current !== 1) return;
      if (drawingPointsRef.current.length < 3) return;

      const imagePoints = [...drawingPointsRef.current];
      const mapPoints = imagePoints
        .map((p) =>
          computeImageToMap(p, referenceImagePointsRef.current, referenceMapPointsRef.current),
        )
        .filter((p): p is MapPoint => p !== null);

      const zoneColor = ZONE_COLORS[zonesRef.current.length % ZONE_COLORS.length];
      const newZone: Zone = {
        id: `zone-${Date.now()}`,
        name: `존 ${zonesRef.current.length + 1}`,
        description: '',
        color: zoneColor,
        imagePoints,
        mapPoints,
      };

      setZones((prev) => [...prev, newZone]);
      setDrawingPoints([]);
      setSelectedZoneId(newZone.id);

      // 드로잉 폴리라인/마커 정리
      if (drawingPolylineRef.current) {
        drawingPolylineRef.current.setMap(null);
        drawingPolylineRef.current = null;
      }
      drawingMarkersRef.current.forEach((m) => m.setMap(null));
      drawingMarkersRef.current = [];

      if (mapRef.current && newZone.mapPoints.length >= 3) {
        const polygon = new naver.maps.Polygon({
          map: mapRef.current,
          paths: [newZone.mapPoints.map((p) => new naver.maps.LatLng(p.lat, p.lng))],
          fillColor: zoneColor,
          fillOpacity: 0.3,
          strokeColor: zoneColor,
          strokeWeight: 2,
        });
        zonePolygonsRef.current.set(newZone.id, polygon);
      }
    });
  }, []);

  // Script onReady 핸들러
  const handleScriptReady = useCallback(() => {
    naverScriptLoaded.current = true;
    initMap();
  }, [initMap]);

  // 지도 div에 대한 callback ref (div가 DOM에 붙는 시점에 초기화 시도)
  const mapElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      mapElement.current = node;
      if (node && naverScriptLoaded.current) {
        initMap();
      }
    },
    [initMap],
  );

  // --- 지도 검색 ---
  const handleSearch = () => {
    const query = searchQuery.trim();
    if (!query || !mapRef.current) return;

    // 1) 좌표 직접 입력 (예: "37.5, 127.0")
    const parts = query.split(',').map((s) => parseFloat(s.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      const point = new naver.maps.LatLng(parts[0], parts[1]);
      mapRef.current.setCenter(point);
      mapRef.current.setZoom(16);
      setSaveResult(null);
      return;
    }

    // 2) 지역명 매핑 (키워드 포함 검색)
    const regionKey = Object.keys(REGION_COORDS).find((key) => query.includes(key));
    if (regionKey) {
      const region = REGION_COORDS[regionKey];
      const point = new naver.maps.LatLng(region.lat, region.lng);
      mapRef.current.setCenter(point);
      mapRef.current.setZoom(region.zoom);
      setSaveResult(null);
      return;
    }

    // 3) Geocoder 사용 (상세 주소)
    if (!window.naver?.maps?.Service) {
      setSaveResult({
        success: false,
        message: '검색 결과가 없습니다. 지역명 또는 "위도, 경도" 형식으로 입력해주세요.',
      });
      return;
    }

    naver.maps.Service.geocode({ query }, (status, response) => {
      if (status !== naver.maps.Service.Status.OK || !response.v2.addresses?.[0]) {
        setSaveResult({ success: false, message: '검색 결과가 없습니다.' });
        return;
      }
      const result = response.v2.addresses[0];
      const point = new naver.maps.LatLng(Number(result.y), Number(result.x));
      mapRef.current!.setCenter(point);
      mapRef.current!.setZoom(16);
      setSaveResult(null);
    });
  };

  // --- 오버레이 ---
  const createOverlay = useCallback(() => {
    if (!mapRef.current || !uploadedImage) return;
    if (referenceImagePoints.length < 3 || referenceMapPoints.length < 3) return;

    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      overlayRef.current = null;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const corners = [
      { x: 0, y: 0 },
      { x: uploadedImage.width, y: 0 },
      { x: uploadedImage.width, y: uploadedImage.height },
      { x: 0, y: uploadedImage.height },
    ];

    const mapCorners = corners
      .map((c) => transformImageToMap(c))
      .filter((p): p is MapPoint => p !== null);
    if (mapCorners.length < 4) return;

    const lats = mapCorners.map((p) => p.lat);
    const lngs = mapCorners.map((p) => p.lng);
    const bounds = new naver.maps.LatLngBounds(
      new naver.maps.LatLng(Math.min(...lats), Math.min(...lngs)),
      new naver.maps.LatLng(Math.max(...lats), Math.max(...lngs)),
    );

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = uploadedImage.width;
    tempCanvas.height = uploadedImage.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;
    tempCtx.drawImage(uploadedImage, 0, 0);

    const overlay = new naver.maps.GroundOverlay(tempCanvas.toDataURL(), bounds, {
      opacity: overlayOpacity / 100,
      map: mapRef.current,
      // Make the overlay non-clickable so map receives click/rightclick events
      clickable: false,
    });
    overlayRef.current = overlay;
  }, [
    uploadedImage,
    referenceImagePoints,
    referenceMapPoints,
    transformImageToMap,
    overlayOpacity,
  ]);

  useEffect(() => {
    if (overlayRef.current) {
      overlayRef.current.setOpacity(overlayOpacity / 100);
    }
  }, [overlayOpacity]);

  // --- 캔버스 ---
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !uploadedImage) return;

    const { scale, offsetX, offsetY } = canvasTransformRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // 이미지를 원본 크기로 그리고 transform이 처리
    ctx.drawImage(uploadedImage, 0, 0, uploadedImage.width, uploadedImage.height);

    if (activeStep === 0) {
      referenceImagePoints.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 / scale, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2 / scale;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${12 / scale}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((i + 1).toString(), p.x, p.y);
      });
    }

    if (activeStep === 1) {
      zones.forEach((zone) => {
        if (zone.imagePoints.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(zone.imagePoints[0].x, zone.imagePoints[0].y);
        zone.imagePoints.forEach((p, i) => {
          if (i > 0) ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        const zColor = zone.color || '#22c55e';
        ctx.fillStyle = zone.id === selectedZoneId ? zColor + '66' : zColor + '4D';
        ctx.fill();
        ctx.strokeStyle = zone.id === selectedZoneId ? zColor : zColor;
        ctx.lineWidth = zone.id === selectedZoneId ? 3 / scale : 2 / scale;
        ctx.stroke();

        const centerX = zone.imagePoints.reduce((sum, p) => sum + p.x, 0) / zone.imagePoints.length;
        const centerY = zone.imagePoints.reduce((sum, p) => sum + p.y, 0) / zone.imagePoints.length;
        ctx.fillStyle = '#000';
        ctx.font = `bold ${14 / scale}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(zone.name, centerX, centerY);
      });

      if (drawingPoints.length > 0) {
        ctx.beginPath();
        ctx.moveTo(drawingPoints[0].x, drawingPoints[0].y);
        drawingPoints.forEach((p, i) => {
          if (i > 0) ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2 / scale;
        ctx.stroke();
        drawingPoints.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5 / scale, 0, Math.PI * 2);
          ctx.fillStyle = '#6366f1';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1 / scale;
          ctx.stroke();
        });
      }
    }

    ctx.restore();
  }, [uploadedImage, activeStep, referenceImagePoints, zones, drawingPoints, selectedZoneId]);

  // redrawCanvas ref 동기화 (이벤트 핸들러에서 최신 버전 사용)
  useEffect(() => {
    redrawCanvasRef.current = redrawCanvas;
  }, [redrawCanvas]);

  // 이미지 변경 시 캔버스 크기 설정 + fit-to-container
  useEffect(() => {
    if (!uploadedImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    if (!container) return;

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight || 400;

    canvas.width = containerWidth;
    canvas.height = containerHeight;

    // 이미지를 컨테이너에 맞추는 초기 스케일 계산
    const scaleX = containerWidth / uploadedImage.width;
    const scaleY = containerHeight / uploadedImage.height;
    const fitScale = Math.min(scaleX, scaleY);

    canvasTransformRef.current = {
      scale: fitScale,
      offsetX: (containerWidth - uploadedImage.width * fitScale) / 2,
      offsetY: (containerHeight - uploadedImage.height * fitScale) / 2,
    };

    redrawCanvas();
  }, [uploadedImage, redrawCanvas]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // 캔버스 휠 줌 (passive: false 필요)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !uploadedImage) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const t = canvasTransformRef.current;
      const zoomFactor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      const newScale = Math.max(0.05, Math.min(20, t.scale * zoomFactor));

      // 마우스 위치를 중심으로 줌
      const newOffsetX = mouseX - (mouseX - t.offsetX) * (newScale / t.scale);
      const newOffsetY = mouseY - (mouseY - t.offsetY) * (newScale / t.scale);

      canvasTransformRef.current = { scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY };
      redrawCanvasRef.current();
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [uploadedImage]);

  // --- 핸들러 ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // 캔버스 마우스 이벤트: 드래그=팬, 클릭=점 찍기
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return; // 좌클릭만
    e.preventDefault();

    isPanningRef.current = true;
    mouseMovedRef.current = false;
    panStartRef.current = { x: e.clientX, y: e.clientY };
    panStartTransformRef.current = { ...canvasTransformRef.current };

    const canvas = canvasRef.current;
    if (canvas) canvas.style.cursor = 'grabbing';

    const handleMouseMove = (ev: MouseEvent) => {
      const dx = ev.clientX - panStartRef.current.x;
      const dy = ev.clientY - panStartRef.current.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        mouseMovedRef.current = true;
      }
      if (mouseMovedRef.current) {
        canvasTransformRef.current = {
          ...panStartTransformRef.current,
          offsetX: panStartTransformRef.current.offsetX + dx,
          offsetY: panStartTransformRef.current.offsetY + dy,
        };
        redrawCanvasRef.current();
      }
    };

    const handleMouseUp = (ev: MouseEvent) => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      isPanningRef.current = false;

      const cvs = canvasRef.current;
      if (cvs) cvs.style.cursor = 'crosshair';

      // 드래그 없이 클릭한 경우 → 점 찍기
      if (!mouseMovedRef.current && ev.button === 0) {
        if (!cvs) return;
        const rect = cvs.getBoundingClientRect();
        const canvasX = ev.clientX - rect.left;
        const canvasY = ev.clientY - rect.top;
        const t = canvasTransformRef.current;
        const x = (canvasX - t.offsetX) / t.scale;
        const y = (canvasY - t.offsetY) / t.scale;

        if (activeStepRef.current === 0) {
          setReferenceImagePoints((prev) => [...prev, { x, y }]);
        } else if (activeStepRef.current === 1) {
          setDrawingPoints((prev) => [...prev, { x, y }]);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, []);

  const handleCanvasRightClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (activeStep !== 1 || drawingPoints.length < 3) return;

    const zoneColor = ZONE_COLORS[zones.length % ZONE_COLORS.length];
    const newZone: Zone = {
      id: `zone-${Date.now()}`,
      name: `존 ${zones.length + 1}`,
      description: '',
      color: zoneColor,
      imagePoints: [...drawingPoints],
      mapPoints: drawingPoints
        .map((p) => transformImageToMap(p))
        .filter((p): p is MapPoint => p !== null),
    };

    setZones((prev) => [...prev, newZone]);
    setDrawingPoints([]);
    setSelectedZoneId(newZone.id);

    // 드로잉 폴리라인/마커 정리
    if (drawingPolylineRef.current) {
      drawingPolylineRef.current.setMap(null);
      drawingPolylineRef.current = null;
    }
    drawingMarkersRef.current.forEach((m) => m.setMap(null));
    drawingMarkersRef.current = [];

    if (mapRef.current && newZone.mapPoints.length >= 3) {
      const polygon = new naver.maps.Polygon({
        map: mapRef.current,
        paths: [newZone.mapPoints.map((p) => new naver.maps.LatLng(p.lat, p.lng))],
        fillColor: zoneColor,
        fillOpacity: 0.3,
        strokeColor: zoneColor,
        strokeWeight: 2,
        clickable: false,
      });
      zonePolygonsRef.current.set(newZone.id, polygon);
    }
  };

  const updateZone = (id: string, updates: Partial<Zone>) => {
    setZones((prev) => {
      const next = prev.map((z) => (z.id === id ? { ...z, ...updates } : z));

      // 색상이 변경된 경우 폴리곤 UI 업데이트
      if (updates.color && typeof updates.color === 'string') {
        const poly = zonePolygonsRef.current.get(id);
        // 수정된 코드 블록
        if (poly) {
          try {
            console.log('Updating polygon color to', updates.color);

            // 객체 전체를 PolygonOptions로 캐스팅하여 전달
            const newOptions: any = {
              fillColor: updates.color,
              strokeColor: updates.color,
            };

            poly.setOptions(newOptions);
          } catch (e) {
            console.error('폴리곤 색상 업데이트 실패', e);
          }
        }
      }

      return next;
    });
  };

  const deleteZone = (id: string) => {
    const index = zones.findIndex((z) => z.id === id);
    if (index !== -1) {
      setZones((prev) => prev.filter((z) => z.id !== id));
      const poly = zonePolygonsRef.current.get(id);
      if (poly) {
        poly.setMap(null);
        zonePolygonsRef.current.delete(id);
      }
    }
    if (selectedZoneId === id) setSelectedZoneId(null);
  };

  const handleResetReference = () => {
    setReferenceImagePoints([]);
    setReferenceMapPoints([]);
    mapPointCountRef.current = 0;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      overlayRef.current = null;
    }
    setSaveResult(null);
  };

  const handleNextStep = () => {
    if (referenceImagePoints.length < 3 || referenceMapPoints.length < 3) {
      setSaveResult({
        success: false,
        message: '이미지와 지도에 각각 최소 3개의 기준점을 찍어주세요.',
      });
      return;
    }
    if (referenceImagePoints.length !== referenceMapPoints.length) {
      setSaveResult({
        success: false,
        message: `이미지(${referenceImagePoints.length}개)와 지도(${referenceMapPoints.length}개)의 기준점 개수가 일치해야 합니다.`,
      });
      return;
    }
    createOverlay();
    setSaveResult(null);
    setActiveStep(1);
  };

  const handleSaveZones = async () => {
    if (zones.length === 0) {
      setSaveResult({ success: false, message: '등록할 구역이 없습니다.' });
      return;
    }
    setIsSaving(true);
    setSaveResult(null);
    try {
      const requestBody = zones.map((zone) => ({
        name: zone.name,
        description: zone.description,
        color: zone.color,
        spots: zone.mapPoints.map((p) => ({ latitude: p.lat, longitude: p.lng })),
      }));
      await api.post(`/festivals/${festivalId}/map/zones`, requestBody);
      setSaveResult({ success: true, message: `${zones.length}개의 존이 등록되었습니다.` });

      // 등록 완료 후 list 모드로 전환
      setTimeout(() => {
        cleanupEditor();
        setMode('list');
        fetchSavedZones();
        setSaveResult(null);
      }, 1500);
    } catch {
      setSaveResult({ success: false, message: '존 등록에 실패했습니다. 다시 시도해주세요.' });
    } finally {
      setIsSaving(false);
    }
  };

  const cleanupEditor = () => {
    setActiveStep(0);
    setZones([]);
    setDrawingPoints([]);
    setReferenceImagePoints([]);
    setReferenceMapPoints([]);
    setUploadedImage(null);
    setSelectedZoneId(null);
    mapPointCountRef.current = 0;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    zonePolygonsRef.current.forEach((p) => p.setMap(null));
    zonePolygonsRef.current.clear();
    if (drawingPolylineRef.current) {
      drawingPolylineRef.current.setMap(null);
      drawingPolylineRef.current = null;
    }
    drawingMarkersRef.current.forEach((m) => m.setMap(null));
    drawingMarkersRef.current = [];
    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      overlayRef.current = null;
    }
    canvasTransformRef.current = { scale: 1, offsetX: 0, offsetY: 0 };
  };

  const startEditor = () => {
    cleanupEditor();
    savedZonePolygonsRef.current.forEach((p) => p.setMap(null));
    savedZonePolygonsRef.current.clear();
    setSelectedSavedZoneId(null);
    setSaveResult(null);
    setMode('editor');
  };

  // --- list 모드: 존 선택/하이라이트 ---
  const handleSelectSavedZone = (zoneId: number) => {
    const isDeselect = selectedSavedZoneId === zoneId;
    setSelectedSavedZoneId(isDeselect ? null : zoneId);

    savedZonePolygonsRef.current.forEach((polygon, id) => {
      const idx = savedZones.findIndex((z) => z.id === id);
      const color = ZONE_COLORS[idx % ZONE_COLORS.length];
      if (!isDeselect && id === zoneId) {
        (polygon as any).setOptions({
          fillOpacity: 0.5,
          strokeWeight: 3,
          strokeColor: color,
          fillColor: color,
        });
      } else {
        (polygon as any).setOptions({
          fillOpacity: 0.2,
          strokeWeight: 1.5,
          strokeColor: color,
          fillColor: color,
        });
      }
    });

    if (!isDeselect && mapRef.current) {
      const zone = savedZones.find((z) => z.id === zoneId);
      if (zone?.spotList?.length) {
        const latlngs = zone.spotList.map((s) => new naver.maps.LatLng(s.latitude, s.longitude));
        const bounds = new naver.maps.LatLngBounds(latlngs[0], latlngs[0]);
        latlngs.forEach((ll) => bounds.extend(ll));
        mapRef.current.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
      }
    }
  };

  if (!mounted) return null;

  const canProceed =
    referenceImagePoints.length >= 3 &&
    referenceMapPoints.length >= 3 &&
    referenceImagePoints.length === referenceMapPoints.length;

  // ==========================================
  // 렌더링
  // ==========================================
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => router.push(`/festival/${festivalId}`)}
          className="inline-flex items-center justify-center px-3 py-1 text-sm font-medium text-blue-500 border border-blue-500 rounded-md transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
        >
          사용자 페이지 바로가기
        </button>
      </Box>

      <Script
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}&submodules=geocoder`}
        onReady={handleScriptReady}
      />

      <nav className="flex items-center gap-1 text-sm text-gray-400 mb-2">
        <Link
          href={`/admin/festival/${festivalId}`}
          className="hover:text-gray-600 transition-colors"
        >
          관리자센터
        </Link>
        <ChevronRight size={14} />
        <span className="text-gray-700 font-medium">지도 구역 설정</span>
      </nav>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        지도 구역 설정
      </Typography>

      {/* ==================== LIST 모드: 상단 영역 ==================== */}
      {mode === 'list' && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="body1" color="text.secondary">
            축제 약도 이미지와 실제 지도의 좌표를 매핑하여 구역을 관리합니다.
          </Typography>
          <button
            type="button"
            onClick={startEditor}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none"
          >
            <Plus size={18} />
            구역 설정하기
          </button>
        </Box>
      )}

      {/* ==================== EDITOR 모드: Stepper + 컨트롤 바 ==================== */}
      {mode === 'editor' && (
        <>
          {/* Custom Stepper */}
          <div className="flex items-center justify-center gap-0 my-6">
            {STEPS.map((label, index) => (
              <React.Fragment key={label}>
                {index > 0 && (
                  <div
                    className={`h-0.5 w-16 mx-2 rounded-full transition-colors ${index <= activeStep ? 'bg-blue-500' : 'bg-gray-200'}`}
                  />
                )}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      index < activeStep
                        ? 'bg-blue-500 text-white'
                        : index === activeStep
                          ? 'bg-blue-500 text-white ring-4 ring-blue-100'
                          : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {index < activeStep ? <Check size={16} /> : index + 1}
                  </div>
                  <span
                    className={`text-sm font-medium ${index <= activeStep ? 'text-gray-900' : 'text-gray-400'}`}
                  >
                    {label}
                  </span>
                </div>
              </React.Fragment>
            ))}
          </div>

          {/* Control Bar */}
          <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm mb-4">
            {/* 1. 왼쪽 그룹: 뒤로가기 및 초기화 버튼 */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  cleanupEditor();
                  setMode('list');
                  setSaveResult(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft size={16} />
                목록으로
              </button>

              {activeStep === 0 && (
                <button
                  type="button"
                  onClick={handleResetReference}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-500 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <RotateCcw size={14} />
                  기준점 초기화
                </button>
              )}

              {activeStep === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (overlayRef.current) {
                      overlayRef.current.setMap(null);
                      overlayRef.current = null;
                    }
                    setActiveStep(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-500 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft size={14} />
                  이전 단계
                </button>
              )}
            </div>

            {/* 2. 오른쪽 그룹: 상태 정보 + 다음/저장 버튼 (여기에 합침) */}
            <div className="flex items-center gap-3">
              {/* 저장 결과 메시지 */}
              {saveResult && (
                <span
                  className={`text-sm font-medium ${saveResult.success ? 'text-green-600' : 'text-red-500'}`}
                >
                  {saveResult.message}
                </span>
              )}

              {/* 기준점 카운터 정보 */}
              {activeStep === 0 && (
                <div className="flex items-center bg-gray-100 rounded-lg p-1 text-xs font-medium">
                  <span className="px-2.5 py-1 rounded-md text-gray-400">기준점</span>
                  <span
                    className={`px-2.5 py-1 rounded-md ${referenceImagePoints.length >= 3 ? 'bg-green-100 text-green-700' : 'text-gray-500'}`}
                  >
                    약도 {referenceImagePoints.length}개
                  </span>
                  <span className="text-gray-300 mx-1">|</span>
                  <span
                    className={`px-2.5 py-1 rounded-md ${referenceMapPoints.length >= 3 ? 'bg-green-100 text-green-700' : 'text-gray-500'}`}
                  >
                    지도 {referenceMapPoints.length}개
                  </span>
                </div>
              )}

              {/* 존 카운터 정보 */}
              {activeStep === 1 && zones.length > 0 && (
                <span className="bg-blue-100 text-blue-700 text-xs px-2.5 py-1 rounded-full font-bold">
                  존 {zones.length}개
                </span>
              )}

              {/* 실행 버튼 (다음/저장) */}
              {activeStep === 0 && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={!canProceed}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  다음 단계
                  <ArrowRight size={16} />
                </button>
              )}
              {activeStep === 1 && (
                <button
                  type="button"
                  onClick={handleSaveZones}
                  disabled={zones.length === 0 || isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-500 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {isSaving ? '저장 중...' : '구역 등록하기'}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* ==================== Grid 레이아웃 ==================== */}
      <Grid container spacing={3}>
        {/* 왼쪽 패널 */}
        <Grid size={{ xs: 12, md: mode === 'editor' ? 5 : 4 }}>
          {/* LIST 모드: 존 목록 */}
          {mode === 'list' && (
            <Paper
              elevation={0}
              sx={{
                p: 3,
                minHeight: '400px',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  등록된 구역 ({savedZones.length}개)
                </Typography>
                {savedZones.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteAllZones}
                    className="inline-flex items-center gap-1 px-3 py-1 text-xs text-red-500 border border-red-300 rounded hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                    전체 삭제
                  </button>
                )}
              </Stack>

              {saveResult && (
                <Typography
                  variant="body2"
                  sx={{
                    mb: 2,
                    p: 1,
                    borderRadius: 1,
                    bgcolor: saveResult.success ? 'success.50' : 'error.50',
                    color: saveResult.success ? 'success.main' : 'error.main',
                  }}
                >
                  {saveResult.message}
                </Typography>
              )}

              {isLoadingZones ? (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                  로딩 중...
                </Typography>
              ) : savedZones.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                  <MapPin size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                  <Typography variant="body2">등록된 존이 없습니다.</Typography>
                  <Typography variant="caption">
                    &quot;구역 설정하기&quot; 버튼을 눌러 존을 등록하세요.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  {savedZones.map((zone, index) => (
                    <Box
                      key={zone.id}
                      onClick={() => handleSelectSavedZone(zone.id)}
                      sx={{
                        p: 2,
                        border: '2px solid',
                        borderColor:
                          selectedSavedZoneId === zone.id
                            ? ZONE_COLORS[index % ZONE_COLORS.length]
                            : 'divider',
                        borderRadius: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        bgcolor:
                          selectedSavedZoneId === zone.id
                            ? `${ZONE_COLORS[index % ZONE_COLORS.length]}10`
                            : 'transparent',
                        '&:hover': {
                          bgcolor:
                            selectedSavedZoneId === zone.id
                              ? `${ZONE_COLORS[index % ZONE_COLORS.length]}10`
                              : 'grey.50',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            bgcolor: ZONE_COLORS[index % ZONE_COLORS.length],
                            flexShrink: 0,
                          }}
                        />
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {zone.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {zone.category} · 좌표 {zone.spotList?.length || 0}개
                          </Typography>
                        </Box>
                      </Box>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSavedZone(zone.id);
                        }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </Box>
                  ))}
                </Stack>
              )}
            </Paper>
          )}

          {/* EDITOR 모드: 약도 이미지 캔버스 */}
          {mode === 'editor' && (
            <div className="flex flex-col h-[600px] bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors border border-blue-200">
                  <Upload size={16} />
                  약도 업로드
                  <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>

              {/* Canvas Area */}
              <div className="flex-1 relative bg-gray-100 overflow-hidden">
                {uploadedImage ? (
                  <>
                    <canvas
                      ref={canvasRef}
                      onMouseDown={handleCanvasMouseDown}
                      onContextMenu={handleCanvasRightClick}
                      style={{
                        display: 'block',
                        cursor: 'crosshair',
                        width: '100%',
                        height: '100%',
                      }}
                    />
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/70 text-white text-xs px-4 py-2 rounded-full backdrop-blur-sm pointer-events-none shadow-lg">
                      {activeStep === 0 && '클릭: 기준점 찍기 · 드래그: 이동 · 스크롤: 확대/축소'}
                      {activeStep === 1 && '클릭: 구역 점 추가 · 우클릭: 구역 완성 · 드래그: 이동'}
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-2xl bg-white/50">
                      <ImageIcon size={48} className="mx-auto mb-3 text-gray-300" />
                      <p className="font-medium text-gray-500">축제 약도 이미지를 업로드하세요</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG 지원</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </Grid>

        {/* 오른쪽 패널: 지도 (항상 렌더링) */}
        <Grid size={{ xs: 12, md: mode === 'editor' ? 7 : 8 }}>
          <Paper
            elevation={0}
            sx={{
              position: 'relative',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              ...(mode === 'editor'
                ? { height: '600px', p: 0 }
                : { p: 3, minHeight: '400px', display: 'flex', flexDirection: 'column' }),
            }}
          >
            {/* Map container - always rendered */}
            <Box
              sx={
                mode === 'editor'
                  ? { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }
                  : {
                      flex: 1,
                      minHeight: '350px',
                      borderRadius: 1,
                      overflow: 'hidden',
                      border: '1px solid #ddd',
                      mb: 1,
                      position: 'relative',
                    }
              }
            >
              <div
                ref={mapElementRef}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              />
            </Box>

            {/* Editor mode: floating panels */}
            {mode === 'editor' && (
              <>
                {/* Floating search bar */}
                <div className="absolute top-3 left-3 right-3 z-10">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 text-sm bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder='예: "강원", "서울" 또는 "37.5, 127.0"'
                      value={searchQuery}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSearchQuery(e.target.value)
                      }
                      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === 'Enter') handleSearch();
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleSearch}
                      className="px-3 py-2 bg-blue-500 text-white rounded-lg shadow-sm hover:bg-blue-600 transition-colors"
                    >
                      <Search size={16} />
                    </button>
                  </div>
                </div>

                {/* Floating overlay control (Step 2) */}
                {activeStep === 1 && overlayRef.current && (
                  <div className="absolute top-16 right-3 z-10 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-3 w-52">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-600">약도 오버레이</span>
                      <span className="text-xs text-gray-400 font-medium">{overlayOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={overlayOpacity}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setOverlayOpacity(parseInt(e.target.value))
                      }
                      className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                )}

                {/* Floating zone list (Step 2) */}
                {activeStep === 1 && zones.length > 0 && (
                  <div className="absolute bottom-3 left-3 right-3 z-10 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-3 max-h-48 overflow-auto">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold text-gray-700">등록할 구역</h4>
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-bold">
                        {zones.length}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {zones.map((zone) => (
                        <div
                          key={zone.id}
                          onClick={() => setSelectedZoneId(zone.id)}
                          className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                            selectedZoneId === zone.id
                              ? 'border-blue-400 bg-blue-50/80'
                              : 'border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          {/* 색상 선택 */}
                          <div className="relative flex-shrink-0">
                            <button
                              type="button"
                              className="w-7 h-7 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
                              style={{ backgroundColor: zone.color || '#22c55e' }}
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                const input = e.currentTarget
                                  .nextElementSibling as HTMLInputElement;
                                input?.click();
                              }}
                              title="색상 변경"
                            />
                            <input
                              type="color"
                              value={zone.color || '#22c55e'}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                updateZone(zone.id, { color: e.target.value })
                              }
                              onClick={(e: React.MouseEvent) => e.stopPropagation()}
                              className="absolute inset-0 w-0 h-0 opacity-0 pointer-events-none"
                            />
                          </div>
                          <input
                            type="text"
                            value={zone.name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              updateZone(zone.id, { name: e.target.value })
                            }
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                            className="flex-1 min-w-0 text-sm px-2 py-1 border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/80"
                          />
                          <input
                            type="text"
                            placeholder="설명"
                            value={zone.description}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              updateZone(zone.id, { description: e.target.value })
                            }
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                            className="flex-1 min-w-0 text-sm px-2 py-1 border border-gray-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/80"
                          />
                          <button
                            type="button"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              deleteZone(zone.id);
                            }}
                            className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded flex-shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
