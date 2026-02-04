'use client';

import React, { useState, useEffect, useRef, useCallback, use } from 'react';
import { Box, Grid, Typography, Paper, Stack } from '@mui/material';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Upload, Save } from 'lucide-react';
import { ImagePoint, MapPoint } from '@/types/adminMap';

interface MapEditorPageProps {
  params: Promise<{ id: string }>;
}

export default function MapEditorPage({ params }: MapEditorPageProps) {
  const { id: festivalId } = use(params);
  const router = useRouter();

  // 상태 관리
  const [mounted, setMounted] = useState(false);
  const [mapPoints, setMapPoints] = useState<MapPoint[]>([]);
  const [imagePoints, setImagePoints] = useState<ImagePoint[]>([]);

  // Ref 관리 (정확한 타입 지정으로 any 제거)
  const mapElement = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 1. 하이드레이션 및 동기 업데이트 에러 해결
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // 2. 네이버 지도 초기화 및 이벤트 등록 부분
  const initMap = useCallback(() => {
    if (!mapElement.current || !window.naver) return;

    const initialMap = new naver.maps.Map(mapElement.current, {
      center: new naver.maps.LatLng(38.1085, 127.7085),
      zoom: 16,
    });
    mapRef.current = initialMap;

    // PointerEvent 타입 지정
    naver.maps.Event.addListener(initialMap, 'click', (e: naver.maps.PointerEvent) => {
      const coord = e.coord; // naver.maps.Coord 타입

      /**
       * 해결 포인트: naver.maps.Coord 타입에서 lat/lng 메서드가 인식되지 않을 경우
       * 표준 속성인 .y (위도)와 .x (경도)를 사용합니다.
       */
      const lat = coord.y;
      const lng = coord.x;

      const newPoint: MapPoint = { lat, lng };

      setMapPoints((prev) => [...prev, newPoint]);

      // 마커 생성
      new naver.maps.Marker({
        position: coord,
        map: initialMap,
        icon: {
          content: `
          <div style="
            background: #000; 
            color: #fff; 
            padding: 2px 8px; 
            border-radius: 4px; 
            font-size: 12px; 
            font-weight: bold;
            border: 1px solid white;
          ">
            ${mapPoints.length + 1}
          </div>`,
          anchor: new naver.maps.Point(10, 10),
        },
      });
    });
  }, [mapPoints.length]);

  // 3. 약도 이미지 업로드 핸들러
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 고정 너비 기준 비율 조정
        const displayWidth = 600;
        canvas.width = displayWidth;
        canvas.height = (img.height / img.width) * displayWidth;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // 4. 캔버스 클릭 핸들러 (이미지 좌표 추출)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setImagePoints((prev) => [...prev, { x, y }]);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((imagePoints.length + 1).toString(), x, y + 3);
    }
  };

  if (!mounted) return null;

  return (
    <Box>
      {/* 사용자 페이지 바로가기 */}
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

      {/* Breadcrumb */}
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
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        축제 약도 이미지와 실제 지도의 좌표를 매핑하여 구역 위치를 관리합니다.
      </Typography>

      <Grid container spacing={3}>
        {/* 왼쪽: 약도 업로드 및 좌표 추출 */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              height: '650px',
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
                약도 포인트: {imagePoints.length}개
              </Typography>
            </Stack>

            <Box
              sx={{
                flex: 1,
                bgcolor: '#f0f0f0',
                overflow: 'auto',
                border: '1px solid #ddd',
                borderRadius: 1,
                position: 'relative',
              }}
            >
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                style={{ display: 'block', cursor: 'crosshair', margin: '0 auto' }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* 오른쪽: 실제 네이버 지도 대응점 설정 */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              height: '650px',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                실제 지도 대응점 매칭 ({mapPoints.length}개)
              </Typography>
            </Box>
            <Box sx={{ flex: 1, borderRadius: 1, overflow: 'hidden', border: '1px solid #ddd' }}>
              <div ref={mapElement} style={{ width: '100%', height: '100%' }} />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          disabled={imagePoints.length < 4 || imagePoints.length !== mapPoints.length}
          onClick={() => alert('매핑 데이터를 생성합니다.')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          매핑 데이터 생성 및 저장
        </button>
      </Box>
    </Box>
  );
}
