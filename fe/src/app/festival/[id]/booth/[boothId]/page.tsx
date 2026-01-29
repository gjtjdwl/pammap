'use client';

import { useParams, useRouter } from 'next/navigation';
import { BOOTH_DATA } from '@/data/boothData';
import {
  Box,
  Typography,
  Divider,
  Button,
  List,
  ListItem,
  Paper,
  IconButton,
  Avatar,
  Stack,
  Chip,
} from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

export default function BoothDetailPage() {
  const { id: festivalId, boothId } = useParams();
  const router = useRouter();
  const booth = BOOTH_DATA.find((b) => b.id === boothId);

  if (!booth) return <Typography sx={{ p: 4 }}>부스 정보를 찾을 수 없습니다.</Typography>;

  return (
    <Box sx={{ bgcolor: '#f1f3f5', minHeight: '100vh' }}>
      {/* 1. 상단 내비게이션 & 메인 이미지 */}
      <Box sx={{ position: 'relative', bgcolor: 'white' }}>
        <IconButton
          onClick={() => router.back()}
          sx={{
            position: 'absolute',
            top: 16,
            left: 16,
            zIndex: 10,
            bgcolor: 'rgba(255,255,255,0.8)',
            '&:hover': { bgcolor: 'white' },
          }}
        >
          <ArrowBackIosNewIcon sx={{ fontSize: 18 }} />
        </IconButton>

        <Box
          component="img"
          src={booth.image || 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=800'}
          sx={{ width: '100%', height: 280, objectFit: 'cover' }}
        />
      </Box>

      {/* 2. 부스 기본 정보 (흰색 카드 스타일) */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: '0 0 24px 24px', mb: 1.5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          sx={{ mb: 2 }}
        >
          <Box>
            <Chip
              label={booth.category}
              size="small"
              sx={{ mb: 1, bgcolor: '#e9ecef', fontWeight: 'bold' }}
            />
            <Typography variant="h4" fontWeight="900" sx={{ letterSpacing: '-0.5px' }}>
              {booth.name}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" color="error" fontWeight="bold">
              현재 대기
            </Typography>
            <Typography variant="h5" fontWeight="900" color="error">
              {booth.waitingTeams}팀
            </Typography>
          </Box>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
          {booth.description}
        </Typography>

        <Divider sx={{ mb: 2, borderStyle: 'dashed' }} />

        <Stack spacing={1.5}>
          <InfoRow label="운영시간" value={booth.time} />
          <InfoRow label="위치" value={booth.location} />
        </Stack>
      </Paper>

      {/* 3. 메뉴판 영역 (QR 주문/키오스크 스타일) */}
      <Box sx={{ px: 2, pb: 12 }}>
        <Typography variant="h6" fontWeight="800" sx={{ mt: 2, mb: 2, px: 1 }}>
          메뉴 선택
        </Typography>

        {booth.hasPayment && booth.menu ? (
          <List sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {booth.menu.map((item) => (
              <Paper
                key={item.id}
                elevation={0}
                sx={{ p: 2, borderRadius: '16px', border: '1px solid #e9ecef' }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  {/* 메뉴 썸네일 */}
                  <Avatar
                    variant="rounded"
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: '#f8f9fa',
                      fontSize: '1.5rem',
                      borderRadius: '12px',
                    }}
                  >
                    🍴
                  </Avatar>

                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight="800">
                      {item.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', mb: 1 }}
                    >
                      {item.description || '인기 메뉴입니다.'}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight="900" color="primary">
                      {item.price.toLocaleString()}원
                    </Typography>
                  </Box>

                  {/* 수량 조절 버튼 */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    sx={{ bgcolor: '#f1f3f5', borderRadius: '20px', p: 0.5 }}
                  >
                    <IconButton size="small">
                      <RemoveIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                    <Typography sx={{ px: 1.5, fontWeight: 'bold' }}>0</Typography>
                    <IconButton size="small">
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </List>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: '16px', color: 'text.secondary' }}>
            등록된 메뉴가 없습니다.
          </Paper>
        )}

        {booth.feeInfo && (
          <Paper
            sx={{
              p: 2,
              mt: 2,
              bgcolor: '#fff9db',
              borderRadius: '12px',
              border: '1px solid #ffec99',
            }}
            elevation={0}
          >
            <Typography variant="body2" sx={{ color: '#f08c00', fontWeight: 'bold' }}>
              💡 이용료 안내: {booth.feeInfo}
            </Typography>
          </Paper>
        )}
      </Box>

      {/* 4. 하단 고정 주문 바 */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          bgcolor: 'white',
          p: 2,
          borderTop: '1px solid #e9ecef',
          zIndex: 100,
        }}
      >
        <Button
          variant="contained"
          fullWidth
          size="large"
          sx={{
            py: 1.8,
            borderRadius: '16px',
            fontWeight: '900',
            fontSize: '1.1rem',
            bgcolor: '#339af0',
            '&:hover': { bgcolor: '#228be6' },
            boxShadow: '0 8px 16px rgba(51, 154, 240, 0.3)',
          }}
        >
          장바구니 담기 (0개)
        </Button>
      </Box>
    </Box>
  );
}

// 정보 행 헬퍼 컴포넌트
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" spacing={2}>
      <Typography
        variant="body2"
        fontWeight="bold"
        sx={{ color: '#868e96', width: 60, flexShrink: 0 }}
      >
        {label}
      </Typography>
      <Typography variant="body2" fontWeight="medium" sx={{ color: '#212529' }}>
        {value}
      </Typography>
    </Stack>
  );
}
