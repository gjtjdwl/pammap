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
  Chip,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bell, Map, CalendarDays, Store, Clock, CheckCircle, ChevronRight } from 'lucide-react';

// 관리 중인 특정 축제 정보 인터페이스
interface MyFestivalStats {
  id: string;
  name: string;
  activeNotices: number;
  eventCount: number;
  boothCount: number;
}

interface RecentActivity {
  id: number;
  type: 'notice' | 'program' | 'booth' | 'inquiry';
  description: string;
  time: string;
  status: 'success' | 'warning' | 'info';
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

  // 현재 관리자가 담당하는 축제 정보
  const myFestival: MyFestivalStats = {
    id: '1',
    name: '진주남강유등축제',
    activeNotices: 2,
    eventCount: 15,
    boothCount: 82,
  };

  // 최근 활동
  const recentActivities: RecentActivity[] = [
    {
      id: 1,
      type: 'notice',
      description: '긴급 알림 "금의 쇼쇼쇼 취소" 등록됨',
      time: '5분 전',
      status: 'warning',
    },
    {
      id: 2,
      type: 'program',
      description: '프로그램 "드론 라이트 쇼" 시간 변경',
      time: '15분 전',
      status: 'success',
    },
    {
      id: 3,
      type: 'booth',
      description: '새 부스 등록 요청 (3건)',
      time: '1시간 전',
      status: 'info',
    },
    {
      id: 4,
      type: 'inquiry',
      description: '문의 답변 완료 (2건)',
      time: '2시간 전',
      status: 'success',
    },
  ];

  // 오늘의 프로그램
  const todayPrograms: TodayProgram[] = [
    { id: 1, time: '18:00', title: '개막식 고유제', location: '진주성' },
    { id: 2, time: '18:30', title: '읍·면·동 상징 등 거리행렬', location: '음악분수대' },
    { id: 3, time: '19:30', title: '초혼점등', location: '망경동 특설무대' },
    { id: 4, time: '20:00', title: '드론 라이트 쇼', location: '망경동 남강둔치' },
    { id: 5, time: '20:00', title: '수상불꽃놀이', location: '진주남강' },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'notice':
        return <Bell size={16} />;
      case 'program':
        return <CalendarDays size={16} />;
      case 'booth':
        return <Store size={16} />;
      default:
        return <CheckCircle size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      default:
        return 'default';
    }
  };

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
          축제의 실시간 알림과 지도 구역 정보를 안전하게 관리하세요.
        </Typography>
      </Box>

      {/* 실시간 요약 카드 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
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
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bell size={24} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  활성화된 알림
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937' }}>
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
              p: 2,
              borderRadius: 2,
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
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CalendarDays size={24} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  남은 행사 일정
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937' }}>
                  {myFestival.eventCount}건
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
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
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Store size={24} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  등록된 부스
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937' }}>
                  {myFestival.boothCount}개
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* 왼쪽: 오늘의 프로그램 (1/3) */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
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
                    py: 1,
                    '&:hover': { bgcolor: '#f8fafc' },
                    borderRadius: 1,
                    cursor: 'pointer',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <Clock size={20} color="#6b7280" />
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
              className="w-full mt-4 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-blue-500 rounded-lg transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
            >
              전체 일정 보기
            </button>
          </Paper>
        </Grid>

        {/* 오른쪽: 최근 활동 (2/3) */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* 주요 관리 기능 */}
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                주요 관리 기능
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.5,
                      cursor: 'pointer',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}`)}
                  >
                    <Bell size={40} color="#f59e0b" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      알림 관리
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: '0.875rem' }}
                    >
                      긴급 메시지
                    </Typography>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.5,
                      cursor: 'pointer',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}/programs`)}
                  >
                    <CalendarDays size={40} color="#3b82f6" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      프로그램
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: '0.875rem' }}
                    >
                      행사 일정
                    </Typography>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.5,
                      cursor: 'pointer',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}/booths`)}
                  >
                    <Store size={40} color="#10b981" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      부스 관리
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: '0.875rem' }}
                    >
                      부스 정보
                    </Typography>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.5,
                      cursor: 'pointer',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}/map`)}
                  >
                    <Map size={40} color="#6366f1" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      지도 설정
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: '0.875rem' }}
                    >
                      구역 매핑
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>

            {/* 최근 활동 */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                최근 활동
              </Typography>
              <List dense>
                {recentActivities.map((activity) => (
                  <ListItem key={activity.id} sx={{ px: 0, py: 1 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <Chip
                        icon={getActivityIcon(activity.type)}
                        label=""
                        size="small"
                        color={getStatusColor(activity.status)}
                        sx={{ width: 32, height: 32, '& .MuiChip-icon': { ml: 0.5 } }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                          {activity.description}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary">
                          {activity.time}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
