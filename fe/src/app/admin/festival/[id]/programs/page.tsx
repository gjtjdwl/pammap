'use client';

import React, { useState, useEffect } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AddIcon from '@mui/icons-material/Add';

export default function AdminProgramPage() {
  const [mounted, setMounted] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openOCRDialog, setOpenOCRDialog] = useState(false);

  // 하이드레이션 방지
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // 더미 데이터 (프론트 확인용)
  const dummyPrograms = [
    {
      id: 1,
      status: 'UPCOMING',
      date: '2024-05-20',
      startTime: '10:00:00',
      endTime: '12:00:00',
      title: '개막식 공연',
      location: '메인 스테이지',
      allDay: false,
    },
    {
      id: 2,
      status: 'ONGOING',
      date: '2024-05-20',
      startTime: '13:00:00',
      endTime: '15:00:00',
      title: '푸드트럭 페스티벌',
      location: '중앙 광장',
      allDay: true,
    },
  ];

  return (
    <Box>
      {/* 상단 버튼 섹션 */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          size="small"
          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
        >
          사용자 페이지 확인하기
        </Button>
      </Box>

      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>
        프로그램 타임테이블 관리
      </Typography>

      {/* OCR 업로드 섹션 (정적) */}
      <Card sx={{ mb: 4, bgcolor: '#f8fafc', boxShadow: 'none', border: '1px solid #e2e8f0' }}>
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
            <Button variant="contained" component="label" startIcon={<UploadFileIcon />}>
              이미지 업로드
              <input type="file" hidden accept="image/*" />
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* 프로그램 목록 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          등록된 프로그램 ({dummyPrograms.length})
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>
          직접 등록
        </Button>
      </Box>

      {/* 테이블 섹션 */}
      <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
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
            {dummyPrograms.map((program) => (
              <TableRow key={program.id} hover>
                <TableCell>
                  <Chip
                    label={program.status === 'UPCOMING' ? '예정' : '진행중'}
                    color={program.status === 'UPCOMING' ? 'primary' : 'success'}
                    size="small"
                  />
                </TableCell>
                <TableCell>{program.date}</TableCell>
                <TableCell>
                  {program.allDay
                    ? '종일'
                    : `${program.startTime.slice(0, 5)} - ${program.endTime.slice(0, 5)}`}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{program.title}</TableCell>
                <TableCell>{program.location}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <IconButton size="small" color="primary">
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 등록/수정 다이얼로그 (UI 확인용) */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>프로그램 등록</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField label="제목" fullWidth placeholder="프로그램 명을 입력하세요" />
            <TextField label="설명" fullWidth multiline rows={2} />
            <TextField label="날짜" type="date" fullWidth InputLabelProps={{ shrink: true }} />
            <FormControlLabel control={<Switch />} label="종일 진행" />
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="시작 시간"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="종료 시간"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
            <TextField label="장소" fullWidth />
            <TextField label="상태" select fullWidth SelectProps={{ native: true }}>
              <option value="UPCOMING">예정</option>
              <option value="ONGOING">진행중</option>
              <option value="COMPLETED">종료</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenDialog(false)} color="inherit">
            취소
          </Button>
          <Button variant="contained" onClick={() => setOpenDialog(false)}>
            저장하기
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
