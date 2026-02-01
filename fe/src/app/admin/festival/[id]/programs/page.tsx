'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import {
  Box,
  Typography,
  Button,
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
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  CircularProgress,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AddIcon from '@mui/icons-material/Add';
import type { FestivalProgram, CreateProgramRequest } from '@/types/program';
import {
  fetchPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
  analyzeTimeTable,
  createProgramsBatch,
} from '@/api/programApi';
import { useRouter } from 'next/navigation';

interface AdminProgramPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminProgramPage({ params }: AdminProgramPageProps) {
  const { id: festivalId } = use(params);

  // 상태 관리
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const [programs, setPrograms] = useState<FestivalProgram[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editingProgram, setEditingProgram] = useState<FestivalProgram | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openOCRDialog, setOpenOCRDialog] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResults, setOcrResults] = useState<Omit<FestivalProgram, 'id'>[]>([]);

  // 폼 데이터
  const [formData, setFormData] = useState<CreateProgramRequest>({
    title: '',
    description: null,
    allDay: false,
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00:00',
    endTime: '11:00:00',
    location: '',
    status: 'UPCOMING',
  });

  // 하이드레이션 에러 방지
  useEffect(() => {
    setMounted(true);
  }, []);

  // 프로그램 목록 조회
  const loadPrograms = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchPrograms(festivalId);
      setPrograms(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '프로그램을 불러오는 중 오류가 발생했습니다.';
      setError(errorMessage);
      console.error('프로그램 조회 오류:', err);
    } finally {
      setIsLoading(false);
    }
  }, [festivalId]);

  useEffect(() => {
    if (mounted) loadPrograms();
  }, [mounted, loadPrograms]);

  // OCR 파일 업로드
  const handleOCRUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setOcrLoading(true);
      setError(null);

      const result = await analyzeTimeTable(file);
      setOcrResults(result.programs);
      setOpenOCRDialog(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'OCR 분석 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setOcrLoading(false);
    }
  };

  // OCR 결과 일괄 등록
  const handleOCRBatchCreate = async () => {
    try {
      setIsLoading(true);
      setError(null);

      await createProgramsBatch(festivalId, ocrResults);
      alert('타임테이블이 일괄 등록되었습니다.');
      setOpenOCRDialog(false);
      setOcrResults([]);
      await loadPrograms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '일괄 등록 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 수정 모드 시작
  const handleEdit = (program: FestivalProgram) => {
    setEditingProgram(program);
    setFormData({
      title: program.title,
      description: program.description,
      allDay: program.allDay,
      date: program.date,
      startTime: program.startTime,
      endTime: program.endTime,
      location: program.location,
      status: program.status,
    });
    setOpenDialog(true);
  };

  // 새 프로그램 추가
  const handleAdd = () => {
    setEditingProgram(null);
    setFormData({
      title: '',
      description: null,
      allDay: false,
      date: new Date().toISOString().split('T')[0],
      startTime: '10:00:00',
      endTime: '11:00:00',
      location: '',
      status: 'UPCOMING',
    });
    setOpenDialog(true);
  };

  // 프로그램 저장
  const handleSave = async () => {
    if (!formData.title.trim() || !formData.location.trim()) {
      alert('제목과 장소를 입력해주세요.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      if (editingProgram) {
        await updateProgram(festivalId, editingProgram.id, formData);
        alert('프로그램이 수정되었습니다.');
      } else {
        await createProgram(festivalId, formData);
        alert('프로그램이 등록되었습니다.');
      }

      setOpenDialog(false);
      await loadPrograms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 프로그램 삭제
  const handleDelete = async (programId: number) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      setIsLoading(true);
      setError(null);
      await deleteProgram(festivalId, programId);
      alert('삭제되었습니다.');
      await loadPrograms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 상태 칩 색상
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UPCOMING':
        return 'primary';
      case 'ONGOING':
        return 'success';
      case 'COMPLETED':
        return 'default';
      default:
        return 'default';
    }
  };

  // 상태 한글 변환
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'UPCOMING':
        return '예정';
      case 'ONGOING':
        return '진행중';
      case 'COMPLETED':
        return '종료';
      default:
        return status;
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
          onClick={() => router.push(`/festival/${festivalId}`)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          사용자 페이지 확인하기
        </Button>
      </Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>
        프로그램 타임테이블 관리
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* OCR 업로드 섹션 */}
      <Card sx={{ mb: 4, bgcolor: '#f8fafc' }}>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <UploadFileIcon sx={{ fontSize: 40, color: '#6366f1' }} />
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                타임테이블 이미지 업로드 (OCR)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                타임테이블 이미지를 업로드하면 자동으로 프로그램 일정을 인식합니다
              </Typography>
            </Box>
            <Button
              variant="contained"
              component="label"
              disabled={ocrLoading}
              startIcon={ocrLoading ? <CircularProgress size={20} /> : <UploadFileIcon />}
            >
              {ocrLoading ? '분석 중...' : '이미지 업로드'}
              <input type="file" hidden accept="image/*" onChange={handleOCRUpload} />
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* 프로그램 목록 섹션 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          등록된 프로그램 ({programs.length})
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
          직접 등록
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>상태</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>날짜</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>시간</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>제목</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>장소</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">
                관리
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {programs.map((program) => (
              <TableRow key={program.id} hover>
                <TableCell>
                  <Chip
                    label={getStatusLabel(program.status)}
                    color={getStatusColor(program.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{program.date}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  {program.allDay
                    ? '종일'
                    : `${program.startTime.slice(0, 5)} - ${program.endTime.slice(0, 5)}`}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{program.title}</TableCell>
                <TableCell>{program.location}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleEdit(program)}
                      disabled={isLoading}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(program.id)}
                      disabled={isLoading}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {programs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  등록된 프로그램이 없습니다.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* OCR 결과 다이얼로그 */}
      <Dialog open={openOCRDialog} onClose={() => setOpenOCRDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>OCR 분석 결과 ({ocrResults.length}건)</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            분석된 프로그램 목록을 확인하고 일괄 등록하세요.
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>제목</TableCell>
                  <TableCell>날짜</TableCell>
                  <TableCell>시간</TableCell>
                  <TableCell>장소</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ocrResults.map((program, index) => (
                  <TableRow key={index}>
                    <TableCell>{program.title}</TableCell>
                    <TableCell>{program.date}</TableCell>
                    <TableCell>
                      {program.startTime.slice(0, 5)} - {program.endTime.slice(0, 5)}
                    </TableCell>
                    <TableCell>{program.location}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenOCRDialog(false)}>취소</Button>
          <Button variant="contained" onClick={handleOCRBatchCreate} disabled={isLoading}>
            {isLoading ? '등록 중...' : '일괄 등록'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 프로그램 등록/수정 다이얼로그 */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingProgram ? '프로그램 수정' : '프로그램 등록'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField
              label="제목"
              fullWidth
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            <TextField
              label="설명"
              fullWidth
              multiline
              rows={2}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value || null })}
            />
            <TextField
              label="날짜"
              type="date"
              fullWidth
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={formData.allDay}
                  onChange={(e) => setFormData({ ...formData, allDay: e.target.checked })}
                />
              }
              label="종일"
            />
            {!formData.allDay && (
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <TextField
                    label="시작 시간"
                    type="time"
                    fullWidth
                    value={formData.startTime.slice(0, 5)}
                    onChange={(e) =>
                      setFormData({ ...formData, startTime: `${e.target.value}:00` })
                    }
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField
                    label="종료 시간"
                    type="time"
                    fullWidth
                    value={formData.endTime.slice(0, 5)}
                    onChange={(e) => setFormData({ ...formData, endTime: `${e.target.value}:00` })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            )}
            <TextField
              label="장소"
              fullWidth
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
            <TextField
              label="상태"
              select
              fullWidth
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as 'UPCOMING' | 'ONGOING' | 'COMPLETED',
                })
              }
              SelectProps={{ native: true }}
            >
              <option value="UPCOMING">예정</option>
              <option value="ONGOING">진행중</option>
              <option value="COMPLETED">종료</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>취소</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={isLoading || !formData.title.trim() || !formData.location.trim()}
          >
            {isLoading ? '저장 중...' : editingProgram ? '수정' : '등록'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
