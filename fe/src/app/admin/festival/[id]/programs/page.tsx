'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Grid,
  CircularProgress,
} from '@mui/material';
import { Trash2, Pencil, Upload, Plus, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

export default function AdminProgramPage() {
  const params = useParams();
  const festivalId = params?.id as string;
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openOCRDialog, setOpenOCRDialog] = useState(false);

  // 하이드레이션 방지
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // 더미 데이터 (프론트 확인용)
  const dummyPrograms = [
    {
      id: 1,
      status: 'UPCOMING',
      date: '2024-05-20',
      startTime: '10:00:00',
      endTime: '12:00:00',
      title: '개막식 공연',
      location: '메인 스테이지',
      allDay: false,
    },
    {
      id: 2,
      status: 'ONGOING',
      date: '2024-05-20',
      startTime: '13:00:00',
      endTime: '15:00:00',
      title: '푸드트럭 페스티벌',
      location: '중앙 광장',
      allDay: true,
    },
  ];

  return (
    <Box>
      {/* 상단 버튼 섹션 */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => router.push(`/festival/${festivalId}/programs`)}
          className="inline-flex items-center justify-center px-3 py-1 text-sm font-medium text-blue-500 border border-blue-500 rounded-md transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
        >
          사용자 페이지 바로가기
        </button>
      </Box>

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-gray-400 mb-2">
        <Link
          href={`/admin/festival/${festivalId}`}
          className="hover:text-gray-600 transition-colors"
        >
          관리자센터
        </Link>
        <ChevronRight size={14} />
        <span className="text-gray-700 font-medium">프로그램 운영</span>
      </nav>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        프로그램 운영
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        축제 행사 일정 및 프로그램 타임테이블을 등록하고 관리합니다.
      </Typography>

      {/* OCR 업로드 섹션 (정적) */}
      <Card sx={{ mb: 4, bgcolor: '#f8fafc', boxShadow: 'none', border: '1px solid #e2e8f0' }}>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <Upload size={40} color="#6366f1" />
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                타임테이블 이미지 업로드 (OCR)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                타임테이블 이미지를 업로드하면 자동으로 프로그램 일정을 인식합니다
              </Typography>
            </Box>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg cursor-pointer transition-colors duration-150 hover:bg-blue-600 focus:outline-none">
              <Upload size={18} />
              이미지 업로드
              <input type="file" hidden accept="image/*" />
            </label>
          </Stack>
        </CardContent>
      </Card>

      {/* 프로그램 목록 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          등록된 프로그램 ({dummyPrograms.length})
        </Typography>
        <button
          type="button"
          onClick={() => setOpenDialog(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none"
        >
          <Plus size={18} />
          직접 등록
        </button>
      </Box>

      {/* 테이블 섹션 */}
      <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                상태
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                날짜
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                시간
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                제목
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                장소
              </TableCell>
              <TableCell
                sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}
                align="center"
              >
                관리
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {dummyPrograms.map((program) => (
              <TableRow key={program.id} hover>
                <TableCell>
                  <Chip
                    label={program.status === 'UPCOMING' ? '예정' : '진행중'}
                    size="small"
                    sx={
                      program.status === 'ONGOING'
                        ? {
                            bgcolor: '#dbeafe',
                            color: '#3b82f6',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                          }
                        : {
                            bgcolor: '#f3f4f6',
                            color: '#374151',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                          }
                    }
                  />
                </TableCell>
                <TableCell>{program.date}</TableCell>
                <TableCell>
                  {program.allDay
                    ? '종일'
                    : `${program.startTime.slice(0, 5)} - ${program.endTime.slice(0, 5)}`}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{program.title}</TableCell>
                <TableCell>{program.location}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <IconButton size="small" color="primary">
                      <Pencil size={18} />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <Trash2 size={18} />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 등록/수정 다이얼로그 (UI 확인용) */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>프로그램 등록</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField label="제목" fullWidth placeholder="프로그램 명을 입력하세요" />
            <TextField label="설명" fullWidth multiline rows={2} />
            <TextField label="날짜" type="date" fullWidth InputLabelProps={{ shrink: true }} />
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
              <span className="ml-3 text-sm font-medium text-gray-700">종일 진행</span>
            </label>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="시작 시간"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="종료 시간"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
            <TextField label="장소" fullWidth />
            <TextField label="상태" select fullWidth SelectProps={{ native: true }}>
              <option value="UPCOMING">예정</option>
              <option value="ONGOING">진행중</option>
              <option value="COMPLETED">종료</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <button
            type="button"
            onClick={() => setOpenDialog(false)}
            className="px-4 py-2 text-sm font-medium text-gray-700 rounded-lg transition-colors duration-150 hover:bg-gray-100 focus:outline-none"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => setOpenDialog(false)}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none"
          >
            저장하기
          </button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
