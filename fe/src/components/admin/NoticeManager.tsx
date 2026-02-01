'use client';

import { useState, useEffect } from 'react';
import { Notice } from '@/types/notice';
import { fetchNotices } from '@/api/noticeApi';

export default function NoticeManager({ festivalId }: { festivalId: string }) {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    fetchNotices(festivalId).then(setNotices);
  }, [festivalId]);

  // ... 나머지 렌더링 로직 (상기 NoticeBanner 명칭 반영)
  return (
    <section>
      <h3 className="text-lg font-bold mb-4">NoticeBanner 관리</h3>
      {/* 등록 Form 및 목록 테이블 구현 */}
    </section>
  );
}
