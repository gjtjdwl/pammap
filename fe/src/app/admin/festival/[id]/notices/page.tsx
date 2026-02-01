'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Switch,
  FormControlLabel,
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
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import type { Notice } from '@/types/notice';
import { fetchNotices, createNotice, updateNotice, deleteNotice } from '@/api/noticeApi';
import { useRouter } from 'next/navigation';

interface AdminNoticePageProps {
  params: Promise<{ id: string }>;
}

export default function AdminNoticePage({ params }: AdminNoticePageProps) {
  const { id: festivalId } = use(params);
  const router = useRouter();

  // 상태 관리
  const [mounted, setMounted] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);

  // 하이드레이션 에러 방지
  useEffect(() => {
    setMounted(true);
  }, []);

  // 공지사항 목록 조회
  const loadNotices = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchNotices(festivalId);
      setNotices(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '공지사항을 불러오는 중 오류가 발생했습니다.';
      setError(errorMessage);
      console.error('공지 조회 오류:', err);
    } finally {
      setIsLoading(false);
    }
  }, [festivalId]);

  useEffect(() => {
    if (mounted) loadNotices();
  }, [mounted, loadNotices]);

  // 수정 모드 시작
  const handleEdit = (notice: Notice) => {
    setEditingNotice(notice);
    setTitle(notice.title);
    setContent(notice.content);
    setIsActive(notice.isActive);
  };

  // 수정 취소
  const handleCancelEdit = () => {
    setEditingNotice(null);
    setTitle('');
    setContent('');
    setIsActive(true);
  };

  // 공지사항 등록
  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) {
      alert('제목과 내용을 입력해주세요.');
      return;
    }

    const payload = {
      title: title.trim(),
      content: content.trim(),
      isActive,
      writerId: 1, // TODO: 실제 사용자 ID로 변경 필요
      expiredAt: '2026-12-31T23:59:59', // TODO: 실제 만료 날짜 설정 필요
    };

    try {
      setIsLoading(true);
      setError(null);
      await createNotice(festivalId, payload);
      alert('공지가 등록되었습니다.');
      setTitle('');
      setContent('');
      await loadNotices();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '공지 등록 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 공지사항 수정
  const handleUpdate = async () => {
    if (!editingNotice) return;
    if (!title.trim() || !content.trim()) {
      alert('제목과 내용을 입력해주세요.');
      return;
    }

    const payload = {
      title: title.trim(),
      content: content.trim(),
      isActive,
      expiredAt: editingNotice.expiredAt,
    };

    try {
      setIsLoading(true);
      setError(null);
      await updateNotice(festivalId, editingNotice.id, payload);
      alert('공지가 수정되었습니다.');
      handleCancelEdit();
      await loadNotices();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '공지 수정 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 공지사항 삭제
  const handleDelete = async (noticeId: number) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      setIsLoading(true);
      setError(null);
      await deleteNotice(festivalId, noticeId);
      alert('삭제되었습니다.');
      await loadNotices();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '공지 삭제 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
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
        공지 알람 관리
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* 공지사항 작성 섹션 */}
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
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
            {editingNotice ? '공지 수정' : '새 공지 등록'}
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="공지 제목"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <TextField
              label="공지 내용"
              fullWidth
              multiline
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                }
                label="즉시 활성화"
              />
              <Stack direction="row" spacing={1}>
                {editingNotice && (
                  <Button variant="outlined" size="large" onClick={handleCancelEdit}>
                    취소
                  </Button>
                )}
                <Button
                  variant="contained"
                  size="large"
                  onClick={editingNotice ? handleUpdate : handleCreate}
                  disabled={isLoading || !title.trim() || !content.trim()}
                >
                  {isLoading
                    ? editingNotice
                      ? '수정 중...'
                      : '등록 중...'
                    : editingNotice
                      ? '공지 수정하기'
                      : '공지 등록하기'}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Paper>

        {/* 공지사항 목록 섹션 */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          }}
        >
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>상태</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>제목</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>내용</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>등록일</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  관리
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {notices.map((notice) => (
                <TableRow key={notice.id} hover>
                  <TableCell>
                    <Chip
                      label={notice.isActive ? '활성' : '비활성'}
                      color={notice.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{notice.title}</TableCell>
                  <TableCell
                    sx={{
                      maxWidth: 300,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {notice.content}
                  </TableCell>
                  <TableCell>{notice.createdAt.split('T')[0]}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEdit(notice)}
                        disabled={isLoading}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(notice.id)}
                        disabled={isLoading}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {notices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    등록된 공지사항이 없습니다.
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
