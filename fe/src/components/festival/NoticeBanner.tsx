'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import { useKeenSlider } from 'keen-slider/react';
import 'keen-slider/keen-slider.min.css';
import { fetchActiveNotices } from '@/api/noticeApi';
import type { Notice } from '@/types/notice';

const CLOSED_NOTICES_KEY = 'closedNotices';

export default function NoticeBanner({ festivalId }: { festivalId: string }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [closedNoticeIds, setClosedNoticeIds] = useState<number[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>({
    initial: 0,
    slideChanged(slider) {
      setCurrentSlide(slider.track.details.rel);
    },
    created() {
      setLoaded(true);
    },
    loop: true,
  });

  useEffect(() => {
    // 로컬스토리지에서 닫은 공지사항 ID 목록 불러오기
    const stored = localStorage.getItem(CLOSED_NOTICES_KEY);
    if (stored) {
      try {
        setClosedNoticeIds(JSON.parse(stored));
      } catch (e) {
        console.error('닫은 공지 목록 파싱 실패:', e);
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadNotices = async () => {
      try {
        const activeNotices = await fetchActiveNotices(festivalId);
        if (isMounted) {
          setNotices(activeNotices);
        }
      } catch (error) {
        console.error('공지사항 로드 중 오류:', error);
      }
    };

    loadNotices();

    return () => {
      isMounted = false;
    };
  }, [festivalId]);

  // 닫지 않은 공지만 필터링
  const visibleNotices = notices.filter((notice) => !closedNoticeIds.includes(notice.id));

  // visibleNotices가 변경될 때 슬라이더 업데이트
  useEffect(() => {
    if (instanceRef.current) {
      instanceRef.current.update();

      // 현재 슬라이드가 범위를 벗어나면 마지막 슬라이드로 이동
      if (currentSlide >= visibleNotices.length && visibleNotices.length > 0) {
        instanceRef.current.moveToIdx(visibleNotices.length - 1);
      }
    }
  }, [visibleNotices.length, currentSlide, instanceRef]);

  const handleClose = (noticeId: number) => {
    const updated = [...closedNoticeIds, noticeId];
    setClosedNoticeIds(updated);
    localStorage.setItem(CLOSED_NOTICES_KEY, JSON.stringify(updated));
  };

  if (visibleNotices.length === 0) return null;

  return (
    <Box sx={{ width: '100%', bgcolor: '#fff9e7', position: 'relative' }}>
      {/* 페이지네이션 인디케이터 */}
      {loaded && instanceRef.current && visibleNotices.length > 1 && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 0.5,
            pt: 1,
            pb: 0.5,
          }}
        >
          {visibleNotices.map((_, idx) => (
            <Box
              key={idx}
              onClick={() => {
                instanceRef.current?.moveToIdx(idx);
              }}
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: currentSlide === idx ? '#ed6c02' : '#ddd',
                cursor: 'pointer',
                transition: 'background-color 0.3s',
              }}
            />
          ))}
        </Box>
      )}

      <div ref={sliderRef} className="keen-slider">
        {visibleNotices.map((notice) => (
          <div key={notice.id} className="keen-slider__slide">
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 1.5,
                position: 'relative',
              }}
            >
              <InfoIcon sx={{ color: '#ed6c02', flexShrink: 0 }} />

              <Box sx={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
                <NoticeText title={notice.title} content={notice.content} />
              </Box>

              <IconButton
                size="small"
                onClick={() => handleClose(notice.id)}
                sx={{
                  flexShrink: 0,
                  color: '#666',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.1)' },
                }}
                aria-label="공지 닫기"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </div>
        ))}
      </div>
    </Box>
  );
}

// 긴 텍스트를 위한 애니메이션 컴포넌트
function NoticeText({ title, content }: { title: string; content: string }) {
  const textRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      if (textRef.current) {
        const element = textRef.current;
        setIsOverflowing(element.scrollWidth > element.clientWidth);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);

    return () => {
      window.removeEventListener('resize', checkOverflow);
    };
  }, [title, content]);

  return (
    <Box
      ref={textRef}
      sx={{
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        position: 'relative',
      }}
    >
      <Typography
        component="div"
        sx={{
          display: 'inline-block',
          fontSize: { xs: '0.875rem', sm: '0.9375rem' },
          animation: isOverflowing ? 'marquee 15s linear infinite' : 'none',
          '@keyframes marquee': {
            '0%': { transform: 'translateX(0)' },
            '100%': { transform: 'translateX(-50%)' },
          },
        }}
      >
        <Typography component="span" sx={{ fontWeight: 'bold' }}>
          [{title}]
        </Typography>
        <Typography component="span" sx={{ ml: 1 }}>
          {content}
        </Typography>
        {isOverflowing && (
          <>
            <Typography component="span" sx={{ fontWeight: 'bold' }}></Typography>
            <Typography component="span" sx={{ ml: 1 }}>
              {content} &nbsp;
            </Typography>
          </>
        )}
      </Typography>
    </Box>
  );
}
