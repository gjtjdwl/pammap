'use client';

import React, { useState, useEffect, useRef, useCallback, use } from 'react';
import { Box, Grid, Typography, Paper, Stack, TextField, Stepper, Step, StepLabel } from '@mui/material';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Upload, Save, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';
import { ImagePoint, MapPoint } from '@/types/adminMap';
import api from '@/api/axios';

interface Zone {
  id: string;
  name: string;
  description: string;
  imagePoints: ImagePoint[]; // 이미지 위 폴리곤 좌표
  mapPoints: MapPoint[]; // 변환된 지도 좌표
}

interface MapEditorPageProps {
  params: Promise<{ id: string }>;
}

const STEPS = ['기준점 매핑', '존 등록'];

export default function MapEditorPage({ params }: MapEditorPageProps) {
  const { id: festivalId } = use(params);
  const router = useRouter();

  // 단계 관리
  const [activeStep, setActiveStep] = useState(0);

  // 상태 관리 - 기준점 매핑
  const [mounted, setMounted] = useState(false);
  const [referenceMapPoints, setReferenceMapPoints] = useState<MapPoint[]>([]);
  const [referenceImagePoints, setReferenceImagePoints] = useState<ImagePoint[]>([]);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);

  // 상태 관리 - 존 등록
  const [zones, setZones] = useState<Zone[]>([]);
  const [drawingPoints, setDrawingPoints] = useState<ImagePoint[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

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

  // 하이드레이션 에러 해결
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // 좌표 변환 함수 (이미지 좌표 → 지도 좌표)
  const transformImageToMap = useCallback((imagePoint: ImagePoint): MapPoint | null => {
    if (referenceImagePoints.length < 4 || referenceMapPoints.length < 4) return null;

    // Bilinear interpolation 기반 변환
    const srcPts = referenceImagePoints;
    const dstPts = referenceMapPoints;

    // 간단한 affine 변환 (3점 사용)
    const x = imagePoint.x;
    const y = imagePoint.y;

    // 행렬 계산을 위한 좌표
    const x1 = srcPts[0].x, y1 = srcPts[0].y;
    const x2 = srcPts[1].x, y2 = srcPts[1].y;
    const x3 = srcPts[2].x, y3 = srcPts[2].y;

    const lat1 = dstPts[0].lat, lng1 = dstPts[0].lng;
    const lat2 = dstPts[1].lat, lng2 = dstPts[1].lng;
    const lat3 = dstPts[2].lat, lng3 = dstPts[2].lng;

    // Affine 변환 계수 계산
    const det = (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
    if (Math.abs(det) < 1e-10) return null;

    const a = ((lat1 - lat3) * (y2 - y3) - (lat2 - lat3) * (y1 - y3)) / det;
    const b = ((x1 - x3) * (lat2 - lat3) - (x2 - x3) * (lat1 - lat3)) / det;
    const c = lat3 - a * x3 - b * y3;

    const d = ((lng1 - lng3) * (y2 - y3) - (lng2 - lng3) * (y1 - y3)) / det;
    const e = ((x1 - x3) * (lng2 - lng3) - (x2 - x3) * (lng1 - lng3)) / det;
    const f = lng3 - d * x3 - e * y3;

    return {
      lat: a * x + b * y + c,
      lng: d * x + e * y + f,
    };
  }, [referenceImagePoints, referenceMapPoints]);

  // 네이버 지도 초기화
  const initMap = useCallback(() => {
    if (!mapElement.current || !window.naver) return;

    const initialMap = new naver.maps.Map(mapElement.current, {
      center: new naver.maps.LatLng(38.1085, 127.7085),
      zoom: 16,
    });
    mapRef.current = initialMap;

    // Step 1: 기준점 매핑 모드
    naver.maps.Event.addListener(initialMap, 'click', (e: naver.maps.PointerEvent) => {
      if (activeStep !== 0) return;

      const coord = e.coord;
      const lat = coord.y;
      const lng = coord.x;

      mapPointCountRef.current += 1;
      const markerNumber = mapPointCountRef.current;

      setReferenceMapPoints((prev) => [...prev, { lat, lng }]);

      const marker = new naver.maps.Marker({
        position: coord,
        map: initialMap,
        icon: {
          content: `
          <div style="
            background: #ef4444;
            color: #fff;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">
            ${markerNumber}
          </div>`,
          anchor: new naver.maps.Point(12, 12),
        },
      });
      markersRef.current.push(marker);
    });
  }, [activeStep]);

  // 캔버스 다시 그리기
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !uploadedImage) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(uploadedImage, 0, 0, canvas.width, canvas.height);

    // Step 1: 기준점 그리기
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

    // Step 2: 존 폴리곤 그리기
    if (activeStep === 1) {
      // 기존 존 그리기
      zones.forEach((zone) => {
        if (zone.imagePoints.length < 2) return;

        ctx.beginPath();
        ctx.moveTo(zone.imagePoints[0].x, zone.imagePoints[0].y);
        zone.imagePoints.forEach((p, i) => {
          if (i > 0) ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        ctx.fillStyle = zone.id === selectedZoneId ? 'rgba(59, 130, 246, 0.4)' : 'rgba(34, 197, 94, 0.3)';
        ctx.fill();
        ctx.strokeStyle = zone.id === selectedZoneId ? '#3b82f6' : '#22c55e';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 존 이름 표시
        const centerX = zone.imagePoints.reduce((sum, p) => sum + p.x, 0) / zone.imagePoints.length;
        const centerY = zone.imagePoints.reduce((sum, p) => sum + p.y, 0) / zone.imagePoints.length;
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(zone.name, centerX, centerY);
      });

      // 현재 그리고 있는 폴리곤
      if (drawingPoints.length > 0) {
        ctx.beginPath();
        ctx.moveTo(drawingPoints[0].x, drawingPoints[0].y);
        drawingPoints.forEach((p, i) => {
          if (i > 0) ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 꼭짓점 표시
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

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // 이미지 업로드 핸들러
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const displayWidth = 600;
        canvas.width = displayWidth;
        canvas.height = (img.height / img.width) * displayWidth;
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // 캔버스 클릭 핸들러
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeStep === 0) {
      // Step 1: 기준점 추가
      setReferenceImagePoints((prev) => [...prev, { x, y }]);
    } else if (activeStep === 1) {
      // Step 2: 존 폴리곤 포인트 추가
      setDrawingPoints((prev) => [...prev, { x, y }]);
    }
  };

  // 폴리곤 완성 (우클릭)
  const handleCanvasRightClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (activeStep !== 1 || drawingPoints.length < 3) return;

    // 새 존 생성
    const newZone: Zone = {
      id: `zone-${Date.now()}`,
      name: `존 ${zones.length + 1}`,
      description: '',
      imagePoints: [...drawingPoints],
      mapPoints: [],
    };

    // 이미지 좌표를 지도 좌표로 변환
    newZone.mapPoints = drawingPoints
      .map((p) => transformImageToMap(p))
      .filter((p): p is MapPoint => p !== null);

    setZones((prev) => [...prev, newZone]);
    setDrawingPoints([]);
    setSelectedZoneId(newZone.id);

    // 지도에 폴리곤 표시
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

  // 존 정보 업데이트
  const updateZone = (id: string, updates: Partial<Zone>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...updates } : z)));
  };

  // 존 삭제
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

  // 기준점 초기화
  const handleResetReference = () => {
    setReferenceImagePoints([]);
    setReferenceMapPoints([]);
    mapPointCountRef.current = 0;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    setSaveResult(null);
  };

  // 다음 단계로
  const handleNextStep = () => {
    if (referenceImagePoints.length < 4 || referenceMapPoints.length < 4) {
      setSaveResult({ success: false, message: '이미지와 지도에 각각 4개의 기준점을 찍어주세요.' });
      return;
    }
    if (referenceImagePoints.length !== referenceMapPoints.length) {
      setSaveResult({ success: false, message: '이미지와 지도의 기준점 개수가 일치해야 합니다.' });
      return;
    }
    setSaveResult(null);
    setActiveStep(1);
  };

  // 존 등록 API 호출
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
        spots: zone.mapPoints.map((p) => ({
          latitude: p.lat,
          longitude: p.lng,
        })),
      }));

      await api.post(`/festivals/${festivalId}/map/zones`, requestBody);

      setSaveResult({ success: true, message: `${zones.length}개의 존이 등록되었습니다.` });
    } catch (error) {
      console.error('존 등록 실패:', error);
      setSaveResult({ success: false, message: '존 등록에 실패했습니다. 다시 시도해주세요.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (!mounted) return null;

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => router.push(`/festival/${festivalId}`)}
          className="inline-flex items-center justify-center px-3 py-1 text-sm font-medium text-blue-500 border border-blue-500 rounded-md transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
        >
          사용자 페이지 바로가기
        </button>
      </Box>

      <Script
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`}
        onReady={initMap}
      />

      <nav className="flex items-center gap-1 text-sm text-gray-400 mb-2">
        <Link href={`/admin/festival/${festivalId}`} className="hover:text-gray-600 transition-colors">
          관리자센터
        </Link>
        <ChevronRight size={14} />
        <span className="text-gray-700 font-medium">지도 구역 설정</span>
      </nav>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        지도 구역 설정
      </Typography>

      {/* Stepper */}
      <Box sx={{ mb: 4 }}>
        <Stepper activeStep={activeStep}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <Grid container spacing={3}>
        {/* 왼쪽: 약도 이미지 */}
        <Grid size={{ xs: 12, md: 6 }}>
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
                  ? `기준점: ${referenceImagePoints.length}/4`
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
                <Typography color="text.secondary">약도 이미지를 업로드하세요</Typography>
              )}
            </Box>

            {activeStep === 1 && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                좌클릭: 폴리곤 점 추가 / 우클릭: 폴리곤 완성
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* 오른쪽: 지도 + 존 목록 */}
        <Grid size={{ xs: 12, md: 6 }}>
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
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
              {activeStep === 0
                ? `지도 기준점 (${referenceMapPoints.length}/4)`
                : '실제 지도'}
            </Typography>

            <Box sx={{ flex: 1, borderRadius: 1, overflow: 'hidden', border: '1px solid #ddd', mb: 2 }}>
              <div ref={mapElement} style={{ width: '100%', height: '100%' }} />
            </Box>

            {/* Step 2: 존 목록 */}
            {activeStep === 1 && zones.length > 0 && (
              <Box sx={{ maxHeight: '150px', overflow: 'auto' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  등록된 존
                </Typography>
                <Stack spacing={1}>
                  {zones.map((zone) => (
                    <Box
                      key={zone.id}
                      sx={{
                        p: 1.5,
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
                      <TextField
                        size="small"
                        placeholder="설명 (선택)"
                        value={zone.description}
                        onChange={(e) => updateZone(zone.id, { description: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                        fullWidth
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* 하단 버튼 영역 */}
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {activeStep === 0 && (
            <button
              type="button"
              onClick={handleResetReference}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg transition-colors duration-150 hover:bg-gray-50 focus:outline-none"
            >
              기준점 초기화
            </button>
          )}
          {activeStep === 1 && (
            <button
              type="button"
              onClick={() => setActiveStep(0)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg transition-colors duration-150 hover:bg-gray-50 focus:outline-none"
            >
              <ArrowLeft size={16} />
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
              disabled={referenceImagePoints.length < 4 || referenceMapPoints.length < 4}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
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
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-green-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-green-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              {isSaving ? '저장 중...' : '존 등록하기'}
            </button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
