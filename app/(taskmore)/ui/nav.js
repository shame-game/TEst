'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';

export default function Nav() {
  const pathname = usePathname();

  const navItems = [
    { href: '/taskmore', icon: SchoolRoundedIcon, content: 'Tất cả' },
    { href: '/taskmore/do', icon: EventNoteRoundedIcon, content: 'Thực hiện' },
    { href: '/taskmore/cli', icon: EventNoteRoundedIcon, content: 'Đang xin' },
    { href: '/taskmore/me', icon: EventNoteRoundedIcon, content: 'Của tôi' },
  ];

  // Xác định index active
  const rawIndex = navItems.findIndex((item) =>
    item.href === '/taskmore' ? pathname === '/taskmore' : pathname.startsWith(item.href)
  );
  const activeIndex = rawIndex >= 0 ? rawIndex : 0;

  // Tính khoảng cách Y cho highlight (54px icon + 8px gap = 62px mỗi item)
  const highlightOffset = activeIndex * (74 + 8);

  // Quản lý hiệu ứng thanh mỏng (5px)
  const [barOffset, setBarOffset] = useState(highlightOffset);
  const [showBar, setShowBar] = useState(true);

  useEffect(() => {
    if (highlightOffset !== barOffset) {
      setShowBar(false);
      const timer = setTimeout(() => {
        setBarOffset(highlightOffset);
        setShowBar(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [highlightOffset, barOffset]);

  return (
    <div
      style={{
        position: 'relative',
        margin: '8px auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        alignItems: 'center',
        width: 100,
      }}
    >
      {/* Phần highlight lớn */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 12,
          width: 74,
          height: 74,
          background: '#d3e9ff',
          borderRadius: 12,
          transform: `translateY(${highlightOffset}px)`,
          transition: 'transform 0.3s ease',
          zIndex: 0,
        }}
      />

      {/* Items chuyển trang */}
      {navItems.map(({ href, icon: Icon, content }) => (
        <Link key={href} href={href}>
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: 8,
              cursor: 'pointer',
              position: 'relative',
              zIndex: 1,
              flexDirection: 'column',
              gap: 3
            }}
            className="flex_center"
          >
            <Icon
              sx={{
                fontSize: 24,
                color: 'var(--main)',
              }}
            />
            <p className='text_5' style={{ color: 'var(--main)' }}>{content}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}