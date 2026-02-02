'use client';

import React, { useEffect, useState } from 'react';
import { Box, Container, Alert, Typography } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';

// 1. 공지사항 데이터 인터페이스 정의
interface Notice {
  id: number;
  title: string;
  content: string;
  isActive: boolean;
  // 필요한 다른 필드들을 추가하세요
}

// 2. API 응답 데이터 인터페이스 정의
interface NoticeResponse {
  status: string;
  message: string;
  data: Notice[];
}

export default function NoticeBanner({ festivalId }: { festivalId: string }) {
  // any 대신 Notice 타입을 사용하고, 초기값은 null로 설정
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    // 컴포넌트 언마운트 시 상태 업데이트를 방지하기 위한 변수
    let isMounted = true;

    const fetchNotice = async () => {
      try {
        const res = await fetch(`/festivals/${festivalId}/emergency-notices/active`);
        if (!res.ok) throw new Error('네트워크 응답에 문제가 발생했습니다.');

        const result: NoticeResponse = await res.json();

        if (isMounted && result.data && result.data.length > 0) {
          setNotice(result.data[0]);
        }
      } catch (error) {
        console.error('공지사항 로드 중 오류:', error);
      }
    };

    fetchNotice();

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
