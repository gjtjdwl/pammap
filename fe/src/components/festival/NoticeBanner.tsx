'use client';

import React, { useEffect, useState } from 'react';
import { Box, Container, Alert, Typography } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { fetchActiveNotice } from '@/api/noticeApi';
import type { Notice } from '@/types/notice';

export default function NoticeBanner({ festivalId }: { festivalId: string }) {
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    // 컴포넌트 언마운트 시 상태 업데이트를 방지하기 위한 변수
    let isMounted = true;

    const loadNotice = async () => {
      try {
        const activeNotice = await fetchActiveNotice(festivalId);
        if (isMounted) {
          setNotice(activeNotice);
        }
      } catch (error) {
        console.error('공지사항 로드 중 오류:', error);
      }
    };

    loadNotice();

    // 클린업 함수
    return () => {
      isMounted = false;
    };
  }, [festivalId]);

  if (!notice) return null;

  return (
    <Box sx={{ width: '100%', bgcolor: '#fff9e7' }}>
      <Container maxWidth="lg" sx={{ px: { xs: 0, sm: 2 } }}>
        <Alert
          severity="warning"
          icon={<InfoIcon />}
          sx={{ borderRadius: { xs: 0, sm: 1 }, my: { xs: 0, sm: 1 } }}
        >
          <Typography variant="subtitle2" component="span" sx={{ fontWeight: 'bold' }}>
            [{notice.title}]
          </Typography>
          <Typography variant="body2" component="span" sx={{ ml: 1 }}>
            {notice.content}
          </Typography>
        </Alert>
      </Container>
    </Box>
  );
}
