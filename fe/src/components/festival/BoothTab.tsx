'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { BOOTH_DATA } from '@/data/boothData';
import { Card, CardContent, Typography, Chip, Box, Avatar, Tabs, Tab, Stack } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

export default function BoothTab() {
  const router = useRouter();
  const { id: festivalId } = useParams();
  const [activeFilter, setActiveFilter] = useState<'전체' | '먹거리' | '살거리' | '체험거리'>(
    '전체',
  );

  const filteredBooths =
    activeFilter === '전체'
      ? BOOTH_DATA
      : BOOTH_DATA.filter((booth) => booth.category === activeFilter);

  const handleBoothClick = (boothId: string) => {
    router.push(`/festival/${festivalId}/booth/${boothId}`);
  };

  const getStatusColor = (status: string) => {
    if (status === '매우 혼잡') return '#FF4D4F';
    if (status === '보통') return '#FF9C6E';
    return '#52C41A';
  };

  return (
    <Box sx={{ position: 'relative', bgcolor: '#f8f9fa' }}>
      {/* 하위 카테고리 영역: 전체에 연한 회색 배경을 깔아 상위 탭과 분리 */}
      <Box
        sx={{
          position: 'sticky',
          top: 80, // HeaderNav 높이
          zIndex: 10,
          backgroundColor: '#f1f3f5', // 영역 전체에 깔리는 연한 회색
          py: 1.5,
          px: 2,
          // 하단 보더를 없애고 영역 자체의 색감으로 구분
          borderBottom: 'none',
        }}
      >
        <Tabs
          value={activeFilter}
          onChange={(_, val) => setActiveFilter(val)}
          variant="scrollable"
          scrollButtons={false}
          sx={{
            minHeight: 'auto',
            '& .MuiTabs-indicator': { display: 'none' }, // 파란색 하단 선 제거
            '& .MuiTabs-flexContainer': { gap: 1 },
          }}
        >
          {[
            { label: '전체', value: '전체' },
            { label: '음식', value: '먹거리' },
            { label: '상품', value: '살거리' },
            { label: '체험', value: '체험거리' },
          ].map((item) => (
            <Tab
              key={item.value}
              label={item.label}
              value={item.value}
              sx={{
                minWidth: 'auto',
                minHeight: 'auto',
                px: 3,
                py: 0.8,
                borderRadius: '12px',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                transition: 'all 0.2s',
                backgroundColor: 'transparent', // 배경색은 부모 Box에서 담당
                color: '#868e96',
                '&.Mui-selected': {
                  // 선택되었을 때만 흰색 버튼처럼 튀어나오게 처리
                  backgroundColor: '#ffffff',
                  color: '#212529',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                },
                '&:hover': { color: '#495057' },
              }}
            />
          ))}
        </Tabs>
      </Box>

      {/* 부스 리스트 영역 */}
      <Stack spacing={2} sx={{ px: 2, py: 2, bgcolor: '#f8f9fa' }}>
        {filteredBooths.map((booth, index) => (
          <Card
            key={booth.id}
            onClick={() => handleBoothClick(booth.id)}
            elevation={0}
            sx={{
              cursor: 'pointer',
              border: '1px solid #eee',
              borderRadius: '20px',
              backgroundColor: '#ffffff',
              '&:hover': { boxShadow: '0 8px 20px rgba(0,0,0,0.06)' },
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', p: '20px !important' }}>
              <Box sx={{ position: 'relative', mr: 2.5 }}>
                <Avatar
                  src={booth.image}
                  variant="rounded"
                  sx={{ width: 84, height: 84, borderRadius: '16px' }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: -6,
                    left: -6,
                    bgcolor: '#FFD6E7',
                    color: '#EB2F96',
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    border: '2px solid white',
                  }}
                >
                  {index + 1}
                </Box>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {booth.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: '#8C8C8C', bgcolor: '#f1f3f5', px: 1, borderRadius: '4px' }}
                  >
                    {booth.detailCategory || booth.category}
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <AccessTimeIcon sx={{ fontSize: 16, color: '#BFBFBF' }} />
                    <Typography variant="caption" sx={{ color: '#8C8C8C' }}>
                      {booth.time}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${booth.status} ${booth.waitingTeams}팀`}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '11px',
                      fontWeight: 'bold',
                      bgcolor: `${getStatusColor(booth.status)}15`,
                      color: getStatusColor(booth.status),
                    }}
                  />
                </Stack>
                <Typography
                  variant="body2"
                  sx={{
                    color: '#8C8C8C',
                    display: '-webkit-box',
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {booth.description}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
