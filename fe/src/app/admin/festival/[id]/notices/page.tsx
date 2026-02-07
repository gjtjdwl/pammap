'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import { Box, Typography, TextField, Paper, Stack, IconButton, Chip, Alert } from '@mui/material';
import { Trash2, Pencil, ChevronRight, Plus, X } from 'lucide-react';
import type { Notice } from '@/types/notice';
import { fetchNotices, createNotice, updateNotice, deleteNotice } from '@/api/noticeApi';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import NoticeCreateModal from '@/components/festival/NoticeCreateModal';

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
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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

  // 공지사항 등록 (모달에서 호출)
  const handleCreateFromModal = async (
    modalTitle: string,
    modalContent: string,
    modalIsActive: boolean,
  ) => {
    const payload = {
      title: modalTitle.trim(),
      content: modalContent.trim(),
      isActive: modalIsActive,
      writerId: 1, // TODO: 실제 사용자 ID로 변경 필요
      expiredAt: '2026-12-31T23:59:59', // TODO: 실제 만료 날짜 설정 필요
    };

    try {
      setIsLoading(true);
      setError(null);
      await createNotice(festivalId, payload);
      alert('공지가 등록되었습니다.');
      await loadNotices();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '공지 등록 중 오류가 발생했습니다.';
      setError(errorMessage);
      alert(errorMessage);
      throw err;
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
    <Box className="pb-20 sm:pb-0">
      {/* 사용자 페이지 바로가기 */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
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

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, mb: 0.5, fontSize: { xs: '1.5rem', sm: '2.125rem' } }}
          >
            서비스 공지
          </Typography>
          <Typography variant="body2" color="text.secondary" className="hidden sm:block">
            긴급 알람 및 서비스 공지사항을 등록하고 관리합니다.
          </Typography>
        </div>
        {/* 데스크톱 새 공지 등록 버튼 */}
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg transition-colors duration-150 hover:bg-blue-700 focus:outline-none shadow-sm"
        >
          <Plus size={18} />새 공지 등록
        </button>
      </div>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* 수정 중인 경우 인라인 수정 폼 표시 */}
        {editingNotice && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              border: '2px solid',
              borderColor: 'primary.main',
              bgcolor: 'primary.50',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                공지 수정
              </Typography>
              <button onClick={handleCancelEdit} className="p-1 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <Stack spacing={2}>
              <TextField
                label="공지 제목"
                fullWidth
                size="small"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <TextField
                label="공지 내용"
                fullWidth
                multiline
                rows={3}
                size="small"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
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
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg transition-colors duration-150 hover:bg-gray-50 focus:outline-none"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={handleUpdate}
                    disabled={isLoading || !title.trim() || !content.trim()}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg transition-colors duration-150 hover:bg-blue-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? '수정 중...' : '수정 완료'}
                  </button>
                </div>
              </Box>
            </Stack>
          </Paper>
        )}

        {/* 공지사항 목록 - 데스크톱 테이블 */}
        <div className="hidden sm:block">
          <Paper
            elevation={0}
            sx={{
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
            }}
          >
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    상태
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    제목
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    내용
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    등록일
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    관리
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {notices.map((notice) => (
                  <tr key={notice.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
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
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{notice.title}</td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{notice.content}</td>
                    <td className="px-4 py-3 text-gray-500 text-sm">
                      {notice.createdAt.split('T')[0]}
                    </td>
                    <td className="px-4 py-3 text-right">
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
                    </td>
                  </tr>
                ))}
                {notices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      등록된 공지사항이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Paper>
        </div>

        {/* 공지사항 목록 - 모바일 카드 */}
        <div className="sm:hidden space-y-3">
          {notices.length === 0 ? (
            <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-200">
              등록된 공지사항이 없습니다.
            </div>
          ) : (
            notices.map((notice) => (
              <div
                key={notice.id}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Chip
                      label={notice.isActive ? '활성' : '비활성'}
                      size="small"
                      sx={
                        notice.isActive
                          ? {
                              bgcolor: '#dbeafe',
                              color: '#3b82f6',
                              fontWeight: 600,
                              fontSize: '0.7rem',
                              height: '20px',
                            }
                          : {
                              bgcolor: '#f3f4f6',
                              color: '#374151',
                              fontWeight: 600,
                              fontSize: '0.7rem',
                              height: '20px',
                            }
                      }
                    />
                    <span className="text-xs text-gray-400">{notice.createdAt.split('T')[0]}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEdit(notice)}
                      disabled={isLoading}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(notice.id)}
                      disabled={isLoading}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{notice.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{notice.content}</p>
              </div>
            ))
          )}
        </div>
      </Stack>

      {/* 모바일 플로팅 버튼 - 하단 탭 네비 위에 위치 */}
      <button
        type="button"
        onClick={() => setIsCreateModalOpen(true)}
        className="sm:hidden fixed bottom-20 right-4 w-14 h-14 flex items-center justify-center bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 active:scale-95 transition-all z-30"
      >
        <Plus size={24} />
      </button>

      {/* 공지 등록 모달 */}
      <NoticeCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateFromModal}
        isLoading={isLoading}
      />
    </Box>
  );
}
