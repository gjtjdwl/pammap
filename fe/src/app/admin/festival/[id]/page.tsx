'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import MapIcon from '@mui/icons-material/Map';
import EventIcon from '@mui/icons-material/Event';
import StoreIcon from '@mui/icons-material/Store';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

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
        return <NotificationsActiveIcon fontSize="small" />;
      case 'program':
        return <EventIcon fontSize="small" />;
      case 'booth':
        return <StoreIcon fontSize="small" />;
      default:
        return <CheckCircleIcon fontSize="small" />;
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
    <Box sx={{ pt: 2 }}>
      {/* 사용자 페이지 바로가기 */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          size="small"
          onClick={() => router.push(`/festival/${myFestival.id}`)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          사용자 페이지 확인하기
        </Button>
      </Box>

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
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
            }}
          >
            <Typography variant="subtitle2" color="text.secondary">
              활성화된 알림
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#ef4444' }}>
              {myFestival.activeNotices}건
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
            }}
          >
            <Typography variant="subtitle2" color="text.secondary">
              남은 행사 일정
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#3b82f6' }}>
              {myFestival.eventCount}건
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
            }}
          >
            <Typography variant="subtitle2" color="text.secondary">
              등록된 부스
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#10b981' }}>
              {myFestival.boothCount}개
            </Typography>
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
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
              height: '100%',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              📅 오늘의 프로그램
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
                    <AccessTimeIcon fontSize="small" color="action" />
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
            <Button
              fullWidth
              size="small"
              onClick={() => router.push(`/admin/festival/${myFestival.id}/programs`)}
              sx={{ mt: 2 }}
            >
              전체 일정 보기
            </Button>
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
                      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}`)}
                  >
                    <NotificationsActiveIcon sx={{ fontSize: 40, color: '#f59e0b' }} />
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
                      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}/programs`)}
                  >
                    <EventIcon sx={{ fontSize: 40, color: '#3b82f6' }} />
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
                      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}/booths`)}
                  >
                    <StoreIcon sx={{ fontSize: 40, color: '#10b981' }} />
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
                      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow:
                          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      },
                    }}
                    onClick={() => router.push(`/admin/festival/${myFestival.id}/map`)}
                  >
                    <MapIcon sx={{ fontSize: 40, color: '#6366f1' }} />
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
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                📊 최근 활동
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
