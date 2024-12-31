'use client';

import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import React, { useState, useEffect } from "react";
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import { useRouter, usePathname } from 'next/navigation';
import LayersIcon from '@mui/icons-material/Layers';
import CircleNotificationsRoundedIcon from '@mui/icons-material/CircleNotificationsRounded';
export default function Nav({ id }) {
  const router = useRouter();
  const pathname = usePathname();

  // Quản lý trạng thái navValue
  const [navValue, setNavValue] = useState('');

  // Đồng bộ navValue với pathname
  useEffect(() => {
    if (pathname.includes(`/project/${id}/overview`)) setNavValue('3');
    else if (pathname.includes(`/project/${id}/member`)) setNavValue('2');
    else if (pathname.includes(`/project/${id}`)) setNavValue('1');
    else setNavValue('');
  }, [pathname, id]);

  // Xử lý thay đổi tab
  const handleNavigationChange = (event, newValue) => {
    switch (newValue) {
      case '1':
        router.push(`/project/${id}`);
        break;
      case '2':
        router.push(`/project/${id}/member`);
        break;
      case '3':
        router.push(`/project/${id}/overview`);
        break;
      default:
        break;
    }
  };

  return (
    <BottomNavigation
      sx={{
        width: '100%',
        justifyContent: 'start',
        borderTop: 'thin solid var(--main)',
      }}
      value={navValue}
      onChange={(event, newValue) => handleNavigationChange(event, newValue)}
    >
      <BottomNavigationAction label="Thông Tin Dự Án" value="1" icon={<LayersIcon />} />
      <BottomNavigationAction label="Thành Viên" value="2" icon={<PeopleAltRoundedIcon />} />
      <BottomNavigationAction label="Cấu hình noti" value="3" icon={<CircleNotificationsRoundedIcon />} />
    </BottomNavigation>
  );
}
