'use client';

import Box from '@mui/material/Box';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import HomeIcon from '@mui/icons-material/Home';
import React from "react";
import Card from '@mui/material/Card';
import SettingsIcon from '@mui/icons-material/Settings';
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import { useRouter, usePathname } from 'next/navigation';
import ExploreIcon from '@mui/icons-material/Explore';
import '@/style/index.css';

export default function Page({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  // Map đường dẫn tới giá trị của BottomNavigation
  const navValue = React.useMemo(() => {
    if (pathname.includes('/setting/prompt')) return '1';
    if (pathname.includes('/setting/group')) return '2';
    if (pathname.includes('/setting/foundation')) return '3';
    return '';
  }, [pathname]);

  const handleNavigationChange = (event, newValue) => {
    switch (newValue) {
      case '1':
        router.push('/setting/prompt');
        break;
      case '2':
        router.push('/setting/group');
        break;
      case '3':
        router.push('/setting/foundation');
        break;
      default:
        break;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: 'calc(100vh - 40px)' }}>
      <Card sx={{ boxShadow: ' rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;', height: 'max-content', overflow: 'unset' }}>

        <div style={{ padding: '16.4px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
          <SettingsIcon sx={{ color: 'var(--main)' }} />
          <p className="text_2">CÀI ĐẶT</p>
        </div>

        {/* Bottom Navigation */}
        <BottomNavigation
          sx={{
            width: '100%',
            justifyContent: 'start',
            borderTop: 'thin solid var(--main)',
          }}
          value={navValue}
          onChange={handleNavigationChange}
        >
          <BottomNavigationAction label="Prompt" value="1" icon={<ExploreIcon />} />
          <BottomNavigationAction label="Nhóm Zalo" value="2" icon={<PeopleAltRoundedIcon />} />
          <BottomNavigationAction label="Nền tảng" value="3" icon={<FacebookRoundedIcon />} />
        </BottomNavigation>
      </Card>

      {/* Nội dung của trang */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {children}
      </div>
    </Box>
  );
}
