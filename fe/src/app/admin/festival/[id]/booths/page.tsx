'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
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
  Alert,
  Grid,
} from '@mui/material';
import { Trash2, Pencil, Plus, ChevronRight, Store } from 'lucide-react';
import type { Booth } from '@/types/booth';
import { fetchBooths, createBooth, updateBooth, deleteBooth } from '@/api/boothApi';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface AdminBoothPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminBoothPage({ params }: AdminBoothPageProps) {
  const { id: festivalId } = use(params);
  const router = useRouter();

  // 상태 관리
  const [mounted, setMounted] = useState(false);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [boothName, setBoothName] = useState('');
  const [description, setDescription] = useState('');
  const [locationCode, setLocationCode] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [openTime, setOpenTime] = useState('');
  const [closeTime, setCloseTime] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editingBooth, setEditingBooth] = useState<Booth | null>(null);
  const [showForm, setShowForm] = useState(false);

  // 하이드레이션 에러 방지
  useEffect(() => {
    setMounted(true);
  }, []);

  // 부스 목록 조회
  const loadBooths = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchBooths(festivalId);
      setBooths(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '부스 목록을 불러오는 중 오류가 발생했습니다.';
      setError(errorMessage);
      console.error('부스 조회 오류:', err);
    } finally {
      setIsLoading(false);
    }
  }, [festivalId]);

  useEffect(() => {
    if (mounted) loadBooths();
  }, [mounted, loadBooths]);

  // 폼 초기화
  const resetForm = () => {
    setBoothName('');
    setDescription('');
    setLocationCode('');
    setLatitude('');
    setLongitude('');
    setImageUrl('');
    setOpenTime('');
    setCloseTime('');
    setEditingBooth(null);
    setShowForm(false);
  };

  // 수정 모드 시작
  const handleEdit = (booth: Booth) => {
    setEditingBooth(booth);
    setBoothName(booth.boothName);
    setDescription(booth.description);
    setLocationCode(booth.locationCode);
    setLatitude(String(booth.latitude));
    setLongitude(String(booth.longitude));
    setImageUrl(booth.imageUrl);
    setOpenTime(booth.openTime);
    setCloseTime(booth.closeTime);
    setShowForm(true);
  };

  // 부스 등록
  const handleCreate = async () => {
    if (!boothName.trim() || !locationCode.trim()) {
      alert('부스명과 위치코드를 입력해주세요.');
      return;
    }

    const payload = {
      boothName: boothName.trim(),
      description: description.trim(),
      locationCode: locationCode.trim(),
      latitude: parseFloat(latitude) || 0,
      longitude: parseFloat(longitude) || 0,
      imageUrl: imageUrl.trim() || undefined,
      openTime: openTime || '00:00',
      closeTime: closeTime || '23:59',
    };

    try {
      setIsLoading(true);
      setError(null);
      await createBooth(festivalId, payload);
      alert('부스가 등록되었습니다.');
      resetForm();
      await loadBooths();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '부스 등록 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 부스 수정
  const handleUpdate = async () => {
    if (!editingBooth) return;
    if (!boothName.trim() || !locationCode.trim()) {
      alert('부스명과 위치코드를 입력해주세요.');
      return;
    }

    const payload = {
      boothName: boothName.trim(),
      description: description.trim(),
      locationCode: locationCode.trim(),
      latitude: parseFloat(latitude) || 0,
      longitude: parseFloat(longitude) || 0,
      imageUrl: imageUrl.trim() || undefined,
      openTime,
      closeTime,
    };

    try {
      setIsLoading(true);
      setError(null);
      await updateBooth(festivalId, editingBooth.boothId, payload);
      alert('부스가 수정되었습니다.');
      resetForm();
      await loadBooths();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '부스 수정 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 부스 삭제
  const handleDelete = async (boothId: number) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      setIsLoading(true);
      setError(null);
      await deleteBooth(festivalId, boothId);
      alert('삭제되었습니다.');
      await loadBooths();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '부스 삭제 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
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

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-gray-400 mb-2">
        <Link
          href={`/admin/festival/${festivalId}`}
          className="hover:text-gray-600 transition-colors"
        >
          관리자센터
        </Link>
        <ChevronRight size={14} />
        <span className="text-gray-700 font-medium">부스 정보 관리</span>
      </nav>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        부스 정보 관리
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        축제 부스 정보를 등록하고 관리합니다.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* 부스 등록/수정 폼 */}
        {showForm && (
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
              {editingBooth ? '부스 수정' : '새 부스 등록'}
            </Typography>
            <Stack spacing={2}>
              <TextField
                label="부스명"
                fullWidth
                value={boothName}
                onChange={(e) => setBoothName(e.target.value)}
                placeholder="부스 이름을 입력하세요"
              />
              <TextField
                label="설명"
                fullWidth
                multiline
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="부스에 대한 설명을 입력하세요"
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 4 }}>
                  <TextField
                    label="위치코드"
                    fullWidth
                    value={locationCode}
                    onChange={(e) => setLocationCode(e.target.value)}
                    placeholder="A-01"
                  />
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <TextField
                    label="위도"
                    fullWidth
                    type="number"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    placeholder="37.123456"
                  />
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <TextField
                    label="경도"
                    fullWidth
                    type="number"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    placeholder="127.123456"
                  />
                </Grid>
              </Grid>
              <TextField
                label="이미지 URL"
                fullWidth
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <TextField
                    label="오픈 시간"
                    type="time"
                    fullWidth
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField
                    label="마감 시간"
                    type="time"
                    fullWidth
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-blue-500 border border-blue-500 rounded-lg transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={editingBooth ? handleUpdate : handleCreate}
                  disabled={isLoading || !boothName.trim() || !locationCode.trim()}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? editingBooth
                      ? '수정 중...'
                      : '등록 중...'
                    : editingBooth
                      ? '부스 수정하기'
                      : '부스 등록하기'}
                </button>
              </Box>
            </Stack>
          </Paper>
        )}

        {/* 부스 목록 헤더 */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            등록된 부스 ({booths.length})
          </Typography>
          {!showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none"
            >
              <Plus size={18} />
              부스 등록
            </button>
          )}
        </Box>

        {/* 부스 목록 테이블 */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  부스명
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  위치코드
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  운영시간
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  대기팀
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  설명
                </TableCell>
                <TableCell
                  sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}
                  align="right"
                >
                  관리
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {booths.map((booth) => (
                <TableRow key={booth.boothId} hover>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Store size={16} color="#6366f1" />
                      <span>{booth.boothName}</span>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={booth.locationCode}
                      size="small"
                      sx={{
                        bgcolor: '#dbeafe',
                        color: '#3b82f6',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    {booth.openTime} - {booth.closeTime}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={`${booth.waitingTeams}팀 대기`}
                      size="small"
                      sx={{
                        bgcolor: booth.waitingTeams > 0 ? '#fef3c7' : '#f3f4f6',
                        color: booth.waitingTeams > 0 ? '#d97706' : '#374151',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    />
                  </TableCell>
                  <TableCell
                    sx={{
                      maxWidth: 250,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {booth.description}
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEdit(booth)}
                        disabled={isLoading}
                      >
                        <Pencil size={18} />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(booth.boothId)}
                        disabled={isLoading}
                      >
                        <Trash2 size={18} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {booths.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    등록된 부스가 없습니다.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
    </Box>
  );
}
