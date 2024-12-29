'use client';

import Box from '@mui/material/Box';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import React, { useState, useEffect } from "react";
import Card from '@mui/material/Card';
import SettingsIcon from '@mui/icons-material/Settings';
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import { useRouter, usePathname } from 'next/navigation';
import ExploreIcon from '@mui/icons-material/Explore';

export default function Page({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  // Quản lý trạng thái navValue
  const [navValue, setNavValue] = useState('');

  // Đồng bộ navValue với pathname
  useEffect(() => {
    if (pathname.includes('/setting/foundation')) setNavValue('3');
    else if (pathname.includes('/setting/prompt')) setNavValue('2');
    else if (pathname.includes('/setting')) setNavValue('1');
    else setNavValue('');
  }, [pathname]);

  // Xử lý thay đổi tab
  const handleNavigationChange = (event, newValue) => {
    setNavValue(newValue); // Cập nhật giá trị navValue
    switch (newValue) {
      case '1':
        router.push('/setting');
        break;
      case '2':
        router.push('/setting/prompt');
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

        <BottomNavigation
          sx={{
            width: '100%',
            justifyContent: 'start',
            borderTop: 'thin solid var(--main)',
          }}
          value={navValue} // Liên kết trạng thái navValue với BottomNavigation
          onChange={handleNavigationChange}
        >
          <BottomNavigationAction label="Nhóm Zalo" value="1" icon={<PeopleAltRoundedIcon />} />
          <BottomNavigationAction label="Prompt" value="2" icon={<ExploreIcon />} />
          <BottomNavigationAction label="Nền tảng" value="3" icon={<FacebookRoundedIcon />} />
        </BottomNavigation>
      </Card>

      <div style={{ flex: 1, overflow: 'hidden' }}>
        {children}
      </div>
    </Box>
  );
}
