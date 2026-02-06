'use client';

import React, { useState, useEffect, useRef, useCallback, use } from 'react';
import {
  Box,
  Grid,
  Typography,
  Paper,
  Stack,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Slider,
} from '@mui/material';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronRight,
  Upload,
  Save,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Search,
  Plus,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { ImagePoint, MapPoint } from '@/types/adminMap';
import api from '@/api/axios';
import { ZoneDataType } from '@/data/mapData';

// --- 타입 ---
interface Zone {
  id: string;
  name: string;
  description: string;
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
  const zonePolygonsRef = useRef<naver.maps.Polygon[]>([]);
  const naverScriptLoaded = useRef(false);
  const savedZonePolygonsRef = useRef<Map<number, naver.maps.Polygon>>(new Map());
  const modeRef = useRef<'list' | 'editor'>('list');

  useEffect(() => {
    activeStepRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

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
      if (referenceImagePoints.length < 3 || referenceMapPoints.length < 3) return null;

      const srcPts = referenceImagePoints;
      const dstPts = referenceMapPoints;
      const x = imagePoint.x;
      const y = imagePoint.y;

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
      if (modeRef.current !== 'editor' || activeStepRef.current !== 0) return;

      const coord = e.coord;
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
      { x: canvas.width, y: 0 },
      { x: canvas.width, y: canvas.height },
      { x: 0, y: canvas.height },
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

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(uploadedImage, 0, 0, canvas.width, canvas.height);

    if (activeStep === 0) {
      referenceImagePoints.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif';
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
        ctx.fillStyle =
          zone.id === selectedZoneId ? 'rgba(59, 130, 246, 0.4)' : 'rgba(34, 197, 94, 0.3)';
        ctx.fill();
        ctx.strokeStyle = zone.id === selectedZoneId ? '#3b82f6' : '#22c55e';
        ctx.lineWidth = 2;
        ctx.stroke();

        const centerX = zone.imagePoints.reduce((sum, p) => sum + p.x, 0) / zone.imagePoints.length;
        const centerY = zone.imagePoints.reduce((sum, p) => sum + p.y, 0) / zone.imagePoints.length;
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px sans-serif';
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
        ctx.lineWidth = 2;
        ctx.stroke();
        drawingPoints.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#6366f1';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.stroke();
        });
      }
    }
  }, [uploadedImage, activeStep, referenceImagePoints, zones, drawingPoints, selectedZoneId]);

  // 이미지 변경 시 캔버스 크기 설정 (리렌더 후 canvas가 DOM에 존재할 때 실행)
  useEffect(() => {
    if (!uploadedImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const containerWidth = canvas.parentElement?.clientWidth || 600;
    const displayWidth = Math.min(containerWidth, uploadedImage.width);
    canvas.width = displayWidth;
    canvas.height = (uploadedImage.height / uploadedImage.width) * displayWidth;
    redrawCanvas();
  }, [uploadedImage, redrawCanvas]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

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

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeStep === 0) {
      setReferenceImagePoints((prev) => [...prev, { x, y }]);
    } else if (activeStep === 1) {
      setDrawingPoints((prev) => [...prev, { x, y }]);
    }
  };

  const handleCanvasRightClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (activeStep !== 1 || drawingPoints.length < 3) return;

    const newZone: Zone = {
      id: `zone-${Date.now()}`,
      name: `존 ${zones.length + 1}`,
      description: '',
      imagePoints: [...drawingPoints],
      mapPoints: drawingPoints
        .map((p) => transformImageToMap(p))
        .filter((p): p is MapPoint => p !== null),
    };

    setZones((prev) => [...prev, newZone]);
    setDrawingPoints([]);
    setSelectedZoneId(newZone.id);

    if (mapRef.current && newZone.mapPoints.length >= 3) {
      const polygon = new naver.maps.Polygon({
        map: mapRef.current,
        paths: [newZone.mapPoints.map((p) => new naver.maps.LatLng(p.lat, p.lng))],
        fillColor: '#22c55e',
        fillOpacity: 0.3,
        strokeColor: '#22c55e',
        strokeWeight: 2,
      });
      zonePolygonsRef.current.push(polygon);
    }
  };

  const updateZone = (id: string, updates: Partial<Zone>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...updates } : z)));
  };

  const deleteZone = (id: string) => {
    const index = zones.findIndex((z) => z.id === id);
    if (index !== -1) {
      setZones((prev) => prev.filter((z) => z.id !== id));
      if (zonePolygonsRef.current[index]) {
        zonePolygonsRef.current[index].setMap(null);
        zonePolygonsRef.current.splice(index, 1);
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
      setSaveResult({ success: false, message: '등록할 존이 없습니다.' });
      return;
    }
    setIsSaving(true);
    setSaveResult(null);
    try {
      const requestBody = zones.map((zone) => ({
        name: zone.name,
        description: zone.description,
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
    zonePolygonsRef.current = [];
    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      overlayRef.current = null;
    }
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
          <Box sx={{ mt: 3, mb: 3, mx: 20 }}>
            <Stepper activeStep={activeStep}>
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
              p: 2,
              bgcolor: 'grey.50',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <button
                type="button"
                onClick={() => {
                  cleanupEditor();
                  setMode('list');
                  setSaveResult(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <ArrowLeft size={16} />
                목록으로
              </button>

              {activeStep === 0 && (
                <button
                  type="button"
                  onClick={handleResetReference}
                  className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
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
                  className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <ArrowLeft size={14} />
                  이전 단계
                </button>
              )}

              {saveResult && (
                <Typography
                  variant="body2"
                  sx={{ color: saveResult.success ? 'success.main' : 'error.main' }}
                >
                  {saveResult.message}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              {activeStep === 0 && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={!canProceed}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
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
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-500 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? '저장 중...' : '구역 등록하기'}
                </button>
              )}
            </Box>
          </Box>
        </>
      )}

      {/* ==================== 공통 Grid 레이아웃 ==================== */}
      <Grid container spacing={3}>
        {/* 왼쪽 패널 */}
        <Grid size={{ xs: 12, md: 6 }}>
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
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: '600px',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg cursor-pointer transition-colors duration-150 hover:bg-blue-600 focus:outline-none">
                  <Upload size={18} />
                  약도 업로드
                  <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                </label>
                <Typography variant="body2" color="text.secondary">
                  {activeStep === 0
                    ? `기준점: 이미지 ${referenceImagePoints.length}개 / 지도 ${referenceMapPoints.length}개`
                    : `존: ${zones.length}개`}
                </Typography>
              </Stack>

              <Box
                sx={{
                  flex: 1,
                  bgcolor: '#f5f5f5',
                  overflow: 'auto',
                  border: '1px solid #ddd',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {uploadedImage ? (
                  <canvas
                    ref={canvasRef}
                    onClick={handleCanvasClick}
                    onContextMenu={handleCanvasRightClick}
                    style={{ display: 'block', cursor: 'crosshair' }}
                  />
                ) : (
                  <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                    <Upload size={48} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
                    <Typography variant="body2">약도 이미지를 업로드하세요</Typography>
                  </Box>
                )}
              </Box>

              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                {activeStep === 0
                  ? '이미지 위 클릭 → 지도 위 같은 위치 클릭 (최소 3쌍, 개수 동일)'
                  : '좌클릭: 폴리곤 점 추가 / 우클릭: 폴리곤 완성'}
              </Typography>
            </Paper>
          )}
        </Grid>

        {/* 오른쪽 패널: 지도 (항상 렌더링) */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              minHeight: mode === 'editor' ? '600px' : '400px',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {/* 검색바 (editor 모드에서만) */}
            {mode === 'editor' && (
              <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder='예: "강원", "서울" 또는 "37.5, 127.0"'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch();
                  }}
                />
                <button
                  type="button"
                  onClick={handleSearch}
                  className="inline-flex items-center justify-center px-3 py-1 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                >
                  <Search size={18} />
                </button>
              </Stack>
            )}

            <Box
              sx={{
                flex: 1,
                minHeight: '350px',
                borderRadius: 1,
                overflow: 'hidden',
                border: '1px solid #ddd',
                mb: 1,
                position: 'relative',
              }}
            >
              <div
                ref={mapElementRef}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              />
            </Box>

            {/* 오버레이 불투명도 (Editor Step 2) */}
            {mode === 'editor' && activeStep === 1 && overlayRef.current && (
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  약도 오버레이 불투명도: {overlayOpacity}%
                </Typography>
                <Slider
                  size="small"
                  value={overlayOpacity}
                  onChange={(_, value) => setOverlayOpacity(value as number)}
                  min={0}
                  max={100}
                  sx={{ py: 0.5 }}
                />
              </Box>
            )}

            {/* Editor Step 2: 등록 중인 존 목록 */}
            {mode === 'editor' && activeStep === 1 && zones.length > 0 && (
              <Box sx={{ maxHeight: '120px', overflow: 'auto' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  등록할 존
                </Typography>
                <Stack spacing={1}>
                  {zones.map((zone) => (
                    <Box
                      key={zone.id}
                      sx={{
                        p: 1,
                        border: '1px solid',
                        borderColor: selectedZoneId === zone.id ? 'primary.main' : 'divider',
                        borderRadius: 1,
                        bgcolor: selectedZoneId === zone.id ? 'primary.50' : 'transparent',
                        cursor: 'pointer',
                      }}
                      onClick={() => setSelectedZoneId(zone.id)}
                    >
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <TextField
                          size="small"
                          value={zone.name}
                          onChange={(e) => updateZone(zone.id, { name: e.target.value })}
                          onClick={(e) => e.stopPropagation()}
                          sx={{ flex: 1 }}
                        />
                        <TextField
                          size="small"
                          placeholder="설명"
                          value={zone.description}
                          onChange={(e) => updateZone(zone.id, { description: e.target.value })}
                          onClick={(e) => e.stopPropagation()}
                          sx={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteZone(zone.id);
                          }}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
