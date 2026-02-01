'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Divider,
  Tooltip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MapIcon from '@mui/icons-material/Map';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useParams();
  const id = params?.id as string;
  const [isOpen, setIsOpen] = useState(true);

  const drawerWidth = 260;
  const collapsedWidth = 70;

  const menuItems = [
    {
      title: '전체 대시보드',
      icon: <DashboardIcon />,
      path: `/admin/festival/${id || ''}`,
      section: 'general',
    },
    ...(id
      ? [
          {
            title: '공지 알람 관리',
            icon: <NotificationsActiveIcon />,
            path: `/admin/festival/${id}/notices`,
            section: 'festival',
          },
          {
            title: '행사 일정 관리',
            icon: <CalendarTodayIcon />,
            path: `/admin/festival/${id}/programs`,
            section: 'festival',
          },
          {
            title: '지도 구역 설정',
            icon: <MapIcon />,
            path: `/admin/festival/${id}/map`,
            section: 'festival',
          },
        ]
      : []),
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: isOpen ? drawerWidth : collapsedWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: isOpen ? drawerWidth : collapsedWidth,
            boxSizing: 'border-box',
            bgcolor: '#1e293b',
            color: 'white',
            transition: 'width 0.3s ease',
            overflowX: 'hidden',
          },
        }}
      >
        <Box
          sx={{
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 64,
          }}
        >
          {isOpen && (
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'white' }}>
              관리자센터
            </Typography>
          )}
          <IconButton onClick={() => setIsOpen(!isOpen)} sx={{ color: 'white' }}>
            {isOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>
        </Box>

        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />

        <List sx={{ px: 1, pt: 2 }}>
          {isOpen && (
            <Typography
              variant="caption"
              sx={{
                px: 2,
                pb: 1,
                color: 'rgba(255,255,255,0.5)',
                textTransform: 'uppercase',
                letterSpacing: 1,
              }}
            >
              General
            </Typography>
          )}
          <ListItem disablePadding>
            <Link href={menuItems[0].path} style={{ width: '100%', textDecoration: 'none' }}>
              <Tooltip title={!isOpen ? menuItems[0].title : ''} placement="right">
                <ListItemButton
                  selected={pathname === menuItems[0].path}
                  sx={{
                    borderRadius: 2,
                    mb: 3,
                    justifyContent: isOpen ? 'initial' : 'center',
                    '&.Mui-selected': {
                      bgcolor: '#3b82f6',
                      '&:hover': { bgcolor: '#2563eb' },
                    },
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: 'white',
                      minWidth: 0,
                      mr: isOpen ? 2 : 'auto',
                      justifyContent: 'center',
                    }}
                  >
                    {menuItems[0].icon}
                  </ListItemIcon>
                  {isOpen && <ListItemText primary={menuItems[0].title} />}
                </ListItemButton>
              </Tooltip>
            </Link>
          </ListItem>

          {id && (
            <>
              {isOpen && (
                <Typography
                  variant="caption"
                  sx={{
                    px: 2,
                    pt: 3,
                    pb: 1,
                    color: 'rgba(255,255,255,0.5)',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}
                >
                  Festival (ID: {id})
                </Typography>
              )}
              {menuItems.slice(1).map((item) => (
                <ListItem key={item.path} disablePadding>
                  <Link href={item.path} style={{ width: '100%', textDecoration: 'none' }}>
                    <Tooltip title={!isOpen ? item.title : ''} placement="right">
                      <ListItemButton
                        selected={pathname === item.path}
                        sx={{
                          borderRadius: 2,
                          mb: 0.5,
                          justifyContent: isOpen ? 'initial' : 'center',
                          '&.Mui-selected': {
                            bgcolor: '#3b82f6',
                            '&:hover': { bgcolor: '#2563eb' },
                          },
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            color: 'white',
                            minWidth: 0,
                            mr: isOpen ? 2 : 'auto',
                            justifyContent: 'center',
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>
                        {isOpen && <ListItemText primary={item.title} />}
                      </ListItemButton>
                    </Tooltip>
                  </Link>
                </ListItem>
              ))}
            </>
          )}
        </List>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          width: `calc(100% - ${isOpen ? drawerWidth : collapsedWidth}px)`,
          transition: 'width 0.3s ease',
          overflow: 'auto',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
