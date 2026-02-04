'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bell, Map, CalendarDays, Store, Clock, ChevronRight } from 'lucide-react';

// 관리 중인 특정 축제 정보 인터페이스
interface MyFestivalStats {
  id: string;
  name: string;
  activeNotices: number;
  eventCount: number;
  boothCount: number;
}

interface TodayProgram {
  id: number;
  time: string;
  title: string;
  location: string;
}

export default function AdminMainPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // 현재 관리자가 담당하는 축제 정보 (데이터 예시)
  const myFestival: MyFestivalStats = {
    id: '1',
    name: '진주남강유등축제',
    activeNotices: 2,
    eventCount: 15,
    boothCount: 82,
  };

  // 오늘의 프로그램 데이터
  const todayPrograms: TodayProgram[] = [
    { id: 1, time: '18:00', title: '개막식 고유제', location: '진주성' },
    { id: 2, time: '18:30', title: '읍·면·동 상징 등 거리행렬', location: '음악분수대' },
    { id: 3, time: '19:30', title: '초혼점등', location: '망경동 특설무대' },
    { id: 4, time: '20:00', title: '드론 라이트 쇼', location: '망경동 남강둔치' },
    { id: 5, time: '20:00', title: '수상불꽃놀이', location: '진주남강' },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Box>
      {/* 사용자 페이지 바로가기 */}

      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => router.push(`/festival/${myFestival.id}`)}
          className="inline-flex items-center justify-center px-3 py-1 text-sm font-medium text-blue-500 border border-blue-500 rounded-md transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
        >
          사용자 페이지 바로가기
        </button>
      </Box>

      {/* Breadcrumb */}

      <nav className="flex items-center gap-1 text-sm text-gray-400 mb-2">
        <Link
          href={`/admin/festival/${myFestival.id}`}
          className="hover:text-gray-600 transition-colors"
        >
          관리자센터
        </Link>

        <ChevronRight size={14} />

        <span className="text-gray-700 font-medium">대시보드</span>
      </nav>

      {/* 상단 웰컴 섹션 */}

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          {myFestival.name} 관리 보드
        </Typography>

        <Typography variant="body1" color="text.secondary">
          축제의 실시간 현황과 지도 구역 정보를 간편하게 관리하세요.
        </Typography>
      </Box>

      {/* 실시간 요약 카드 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'white',
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '50%',
                  bgcolor: '#fef3c7',
                  color: '#f59e0b',
                  display: 'flex',
                }}
              >
                <Bell size={24} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  서비스 공지
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {myFestival.activeNotices}건
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'white',
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '50%',
                  bgcolor: '#dbeafe',
                  color: '#3b82f6',
                  display: 'flex',
                }}
              >
                <CalendarDays size={24} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  운영 프로그램
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {myFestival.eventCount}개
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'white',
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '50%',
                  bgcolor: '#d1fae5',
                  color: '#10b981',
                  display: 'flex',
                }}
              >
                <Store size={24} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  등록된 부스
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {myFestival.boothCount}개
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* 왼쪽: 오늘의 프로그램 */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              height: '100%',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              오늘의 프로그램
            </Typography>
            <List dense>
              {todayPrograms.map((program) => (
                <ListItem
                  key={program.id}
                  sx={{
                    px: 0,
                    py: 1.5,
                    borderBottom: '1px solid',
                    borderColor: 'grey.50',
                    '&:last-child': { borderBottom: 0 },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Clock size={18} color="#9ca3af" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {program.time} {program.title}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {program.location}
                      </Typography>
                    }
                  />
                </ListItem>
              ))}
            </List>
            <button
              type="button"
              onClick={() => router.push(`/admin/festival/${myFestival.id}/programs`)}
              className="w-full mt-4 py-2 text-sm font-medium text-gray-500 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              전체 일정 보기
            </button>
          </Paper>
        </Grid>

        {/* 오른쪽: 주요 관리 기능 바로가기 */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              주요 관리 기능
            </Typography>
            <Grid container spacing={2}>
              {/* 1. 서비스 공지 */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    cursor: 'pointer',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)',
                    },
                  }}
                  onClick={() => router.push(`/admin/festival/${myFestival.id}/notices`)}
                >
                  <Bell size={32} color="#f59e0b" />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      서비스 공지
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      긴급 알림 및 공지사항 관리
                    </Typography>
                  </Box>
                </Paper>
              </Grid>

              {/* 2. 프로그램 운영 */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    cursor: 'pointer',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)',
                    },
                  }}
                  onClick={() => router.push(`/admin/festival/${myFestival.id}/programs`)}
                >
                  <CalendarDays size={32} color="#3b82f6" />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      프로그램 운영
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      행사 일정 및 타임테이블 관리
                    </Typography>
                  </Box>
                </Paper>
              </Grid>

              {/* 3. 지도 구역 설정 */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    cursor: 'pointer',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)',
                    },
                  }}
                  onClick={() => router.push(`/admin/festival/${myFestival.id}/map`)}
                >
                  <Map size={32} color="#6366f1" />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      지도 구역 설정
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      축제장 맵핑 및 장소 데이터
                    </Typography>
                  </Box>
                </Paper>
              </Grid>

              {/* 4. 부스 정보 관리 */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    cursor: 'pointer',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)',
                    },
                  }}
                  onClick={() => router.push(`/admin/festival/${myFestival.id}/booths`)}
                >
                  <Store size={32} color="#10b981" />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      부스 정보 관리
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      판매 및 체험 부스 등록/수정
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
