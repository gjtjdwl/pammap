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
} from '@mui/material';
import { Trash2, Pencil, ChevronRight } from 'lucide-react';
import type { Notice } from '@/types/notice';
import { fetchNotices, createNotice, updateNotice, deleteNotice } from '@/api/noticeApi';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
        <span className="text-gray-700 font-medium">서비스 공지</span>
      </nav>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        서비스 공지
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        긴급 알람 및 서비스 공지사항을 등록하고 관리합니다.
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
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
                <span className="ml-3 text-sm font-medium text-gray-700">즉시 활성화</span>
              </label>
              <div className="flex items-center gap-2">
                {editingNotice && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-blue-500 border border-blue-500 rounded-lg transition-colors duration-150 hover:bg-blue-50 focus:outline-none"
                  >
                    취소
                  </button>
                )}
                <button
                  type="button"
                  onClick={editingNotice ? handleUpdate : handleCreate}
                  disabled={isLoading || !title.trim() || !content.trim()}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-lg transition-colors duration-150 hover:bg-blue-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? editingNotice
                      ? '수정 중...'
                      : '등록 중...'
                    : editingNotice
                      ? '공지 수정하기'
                      : '공지 등록하기'}
                </button>
              </div>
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
          }}
        >
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  상태
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  제목
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  내용
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.75rem' }}>
                  등록일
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
              {notices.map((notice) => (
                <TableRow key={notice.id} hover>
                  <TableCell>
                    <Chip
                      label={notice.isActive ? '활성' : '비활성'}
                      size="small"
                      sx={
                        notice.isActive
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
                        <Pencil size={18} />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(notice.id)}
                        disabled={isLoading}
                      >
                        <Trash2 size={18} />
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
