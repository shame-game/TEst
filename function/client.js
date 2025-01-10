'use client'

import YouTubeIcon from '@mui/icons-material/YouTube';
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import LanguageIcon from '@mui/icons-material/Language';
import { F_tiktok, F_zalo } from '@/components/(svg)';

export function renderIcon(type, index) {
  switch (type) {
    case 'Facebook':
      return <FacebookRoundedIcon key={index} sx={{ color: 'var(--main)', fontSize: 20 }} />;
    case 'Youtube':
      return <YouTubeIcon key={index} sx={{ color: 'red', fontSize: 20 }} />;
    case 'Website':
      return <LanguageIcon key={index} sx={{ color: 'red', fontSize: 20 }} />;
    case 'Tiktok':
      return <F_tiktok c={'#4a4951'} h={17} w={17} key={index} />;
    case 'Zalo':
      return <F_zalo c={'#4a4951'} h={17} w={17} key={index} />;
    default:
      return null;
  }
};


