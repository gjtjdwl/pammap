'use client';

import React, { useState, useEffect, useCallback } from 'react';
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
import type {
  FestivalProgramResponse,
  OCRProgramResult,
  CreateProgramRequest,
} from '@/types/program';
import { getPrograms, extractPrograms, createPrograms } from '@/api/programApi';

export default function AdminProgramPage() {
  const params = useParams();
  const festivalId = params?.id as string;
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [programs, setPrograms] = useState<FestivalProgramResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  // OCR 관련
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResults, setOcrResults] = useState<OCRProgramResult[]>([]);
  const [openOCRDialog, setOpenOCRDialog] = useState(false);
  const [ocrSaving, setOcrSaving] = useState(false);

  // 등록 다이얼로그
  const [openDialog, setOpenDialog] = useState(false);

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPrograms(festivalId, selectedDate);
      setPrograms(data);
    } finally {
      setLoading(false);
    }
  }, [festivalId, selectedDate]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && festivalId && selectedDate) {
      fetchPrograms();
    }
  }, [mounted, festivalId, selectedDate, fetchPrograms]);

  // OCR 이미지 업로드 핸들러
  const handleOCRUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrLoading(true);
    try {
      const results = await extractPrograms(festivalId, file);
      setOcrResults(results);
      setOpenOCRDialog(true);
    } catch (error) {
      console.error('OCR 추출 실패:', error);
      alert('이미지에서 프로그램을 추출하는 데 실패했습니다.');
    } finally {
      setOcrLoading(false);
      e.target.value = '';
    }
  };

  // OCR 결과 필드 수정 핸들러
  const handleOCRFieldChange = (
    index: number,
    field: keyof OCRProgramResult,
    value: string | boolean,
  ) => {
    setOcrResults((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  // OCR 결과 행 삭제
  const handleRemoveOCRRow = (index: number) => {
    setOcrResults((prev) => prev.filter((_, i) => i !== index));
  };

  // OCR 결과 저장
  const handleSaveOCRResults = async () => {
    if (ocrResults.length === 0) return;

    setOcrSaving(true);
    try {
      const payload: CreateProgramRequest[] = ocrResults.map((item) => ({
        title: item.name,
        description: item.description || null,
        allDay: item.allDay,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        location: item.location,
        status: 'UPCOMING' as const,
      }));

      await createPrograms(festivalId, payload);
      setOpenOCRDialog(false);
      setOcrResults([]);
      await fetchPrograms();
    } catch (error) {
      console.error('프로그램 저장 실패:', error);
      alert('프로그램 저장에 실패했습니다.');
    } finally {
      setOcrSaving(false);
    }
  };

  if (!mounted) return null;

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

      {/* OCR 업로드 섹션 */}
      <Card
        sx={{
          mb: 4,
          bgcolor: '#f8fafc',
          boxShadow: 'none',
          border: '1px solid #e2e8f0',
        }}
      >
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <Upload size={40} color="#6366f1" />
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                타임테이블 이미지 업로드 (OCR)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                타임테이블 이미지를 업로드하면 자동으로 프로그램 일정을
                인식합니다
              </Typography>
            </Box>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg cursor-pointer transition-colors duration-150 hover:bg-blue-600 focus:outline-none">
              {ocrLoading ? (
                <CircularProgress size={18} sx={{ color: 'white' }} />
              ) : (
                <Upload size={18} />
              )}
              {ocrLoading ? '분석 중...' : '이미지 업로드'}
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleOCRUpload}
                disabled={ocrLoading}
              />
            </label>
          </Stack>
        </CardContent>
      </Card>

      {/* 프로그램 목록 헤더 */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            등록된 프로그램 ({programs.length})
          </Typography>
          <TextField
            type="date"
            size="small"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ width: 180 }}
          />
        </Stack>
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
      <TableContainer
        component={Paper}
        sx={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}
      >
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: 600,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                }}
              >
                상태
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                }}
              >
                날짜
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                }}
              >
                시간
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                }}
              >
                제목
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                }}
              >
                장소
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 600,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                }}
                align="center"
              >
                관리
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : programs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  align="center"
                  sx={{ py: 4, color: '#9ca3af' }}
                >
                  등록된 프로그램이 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              programs.map((program) => (
                <TableRow key={program.id} hover>
                  <TableCell>
                    <Chip
                      label={
                        program.status === 'UPCOMING'
                          ? '예정'
                          : program.status === 'ONGOING'
                            ? '진행중'
                            : '종료'
                      }
                      size="small"
                      sx={
                        program.status === 'ONGOING'
                          ? {
                              bgcolor: '#dbeafe',
                              color: '#3b82f6',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                            }
                          : program.status === 'COMPLETED'
                            ? {
                                bgcolor: '#f3f4f6',
                                color: '#6b7280',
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
                  <TableCell sx={{ fontWeight: 600 }}>
                    {program.title}
                  </TableCell>
                  <TableCell>{program.location}</TableCell>
                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="flex-end"
                    >
                      <IconButton size="small" color="primary">
                        <Pencil size={18} />
                      </IconButton>
                      <IconButton size="small" color="error">
                        <Trash2 size={18} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 등록/수정 다이얼로그 */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>프로그램 등록</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField
              label="제목"
              fullWidth
              placeholder="프로그램 명을 입력하세요"
            />
            <TextField label="설명" fullWidth multiline rows={2} />
            <TextField
              label="날짜"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
              <span className="ml-3 text-sm font-medium text-gray-700">
                종일 진행
              </span>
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
            <TextField
              label="상태"
              select
              fullWidth
              SelectProps={{ native: true }}
            >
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

      {/* OCR 결과 확인/수정 다이얼로그 */}
      <Dialog
        open={openOCRDialog}
        onClose={() => !ocrSaving && setOpenOCRDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          OCR 추출 결과 확인
          <Typography variant="body2" color="text.secondary">
            추출된 프로그램 정보를 확인하고 수정한 뒤 저장하세요.
          </Typography>
        </DialogTitle>
        <DialogContent>
          {ocrResults.length === 0 ? (
            <Typography
              color="text.secondary"
              sx={{ py: 4, textAlign: 'center' }}
            >
              추출된 프로그램이 없습니다.
            </Typography>
          ) : (
            <TableContainer sx={{ mt: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, minWidth: 160 }}>
                      프로그램명
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>
                      날짜
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, minWidth: 100 }}>
                      시작
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, minWidth: 100 }}>
                      종료
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>
                      장소
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, minWidth: 140 }}>
                      설명
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      삭제
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ocrResults.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <TextField
                          size="small"
                          fullWidth
                          value={item.name}
                          onChange={(e) =>
                            handleOCRFieldChange(idx, 'name', e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          type="date"
                          fullWidth
                          value={item.date}
                          onChange={(e) =>
                            handleOCRFieldChange(idx, 'date', e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          type="time"
                          fullWidth
                          value={item.startTime?.slice(0, 5)}
                          onChange={(e) =>
                            handleOCRFieldChange(
                              idx,
                              'startTime',
                              e.target.value + ':00',
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          type="time"
                          fullWidth
                          value={item.endTime?.slice(0, 5)}
                          onChange={(e) =>
                            handleOCRFieldChange(
                              idx,
                              'endTime',
                              e.target.value + ':00',
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          fullWidth
                          value={item.location}
                          onChange={(e) =>
                            handleOCRFieldChange(
                              idx,
                              'location',
                              e.target.value,
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          fullWidth
                          value={item.description}
                          onChange={(e) =>
                            handleOCRFieldChange(
                              idx,
                              'description',
                              e.target.value,
                            )
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveOCRRow(idx)}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <button
            type="button"
            onClick={() => setOpenOCRDialog(false)}
            disabled={ocrSaving}
            className="px-4 py-2 text-sm font-medium text-gray-700 rounded-lg transition-colors duration-150 hover:bg-gray-100 focus:outline-none"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSaveOCRResults}
            disabled={ocrSaving || ocrResults.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none disabled:opacity-50"
          >
            {ocrSaving && <CircularProgress size={16} sx={{ color: 'white' }} />}
            {ocrSaving ? '저장 중...' : `${ocrResults.length}개 프로그램 저장`}
          </button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
