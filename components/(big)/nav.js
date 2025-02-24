'use client';

import React, { useState, useMemo } from 'react';
import {
  SVG_left,
  SVG_right,
  SVG_tasks,
  SVG_calendar,
  SVG_project,
  SVG_person,
} from '@/components/(svg)';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import WidgetsIcon from '@mui/icons-material/Widgets';
import ExtensionIcon from '@mui/icons-material/Extension';
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import Tooltip from '@mui/material/Tooltip';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import MyDialog from './profile';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TextField from '@mui/material/TextField';
import { Avatar } from '@mui/material';
import air from './project.module.css'

export default function Navbar({ data }) {
  const [open, setOpen] = useState(false);            // Dialog Đăng xuất
  const [isExpanded, setIsExpanded] = useState(false); // Mở rộng/thu gọn nav
  const [l, sl] = useState(false);                    // Backdrop (xoay tròn)
  const [searchOpen, setSearchOpen] = useState(false); // Mở/đóng khung tìm kiếm

  const pathname = usePathname();
  if (pathname.slice(0, 6) === '/task/') return null;

  const toggleNavbar = () => setIsExpanded((prev) => !prev);

  // Menu items
  const menuItems = useMemo(() => {
    const baseItems = [
      { icon: <SVG_tasks h={20} w={20} c="white" />, label: 'Công việc', link: '/' },
      { icon: <SVG_calendar h={20} w={20} c="white" />, label: 'Lịch làm việc', link: '/calendar' },
      { icon: <SVG_project h={20} w={22} c="white" />, label: 'Dự án', link: '/project' },
      {
        icon: <AssignmentRoundedIcon sx={{ fontSize: '25px', color: 'white' }} />,
        label: 'Việc làm thêm',
        link: '/taskmore',
      },
      {
        icon: <ExtensionIcon sx={{ fontSize: '25px', color: 'white' }} />,
        label: 'Công cụ',
        link: '/tools',
      },
    ];
    // Nếu là quản lý, thêm mục "Nhân sự" và "Thêm"
    if (data.Role === 'Quản lý') {
      baseItems.push({
        icon: <SVG_person h={20} w={22} c="white" />,
        label: 'Nhân sự',
        link: '/person',
      });
      baseItems.push({
        icon: <WidgetsIcon sx={{ fontSize: '25px', color: 'white' }} />,
        label: 'Thêm',
        link: '/more',
      });
    }
    return baseItems;
  }, [data]);

  return (
    <>
      {/* Overlay cho navbar khi mở rộng */}
      {isExpanded && <div className="overlay" onClick={toggleNavbar} />}

      {/* Navbar */}
      <div className={`navbarContainer ${isExpanded ? 'navbarExpanded' : ''}`}>
        <div className="navHeader">
          <div className={`logoWrapper ${isExpanded ? 'logoWrapperExpanded' : ''}`}>
            <Image
              src="https://lh3.googleusercontent.com/d/1MWQiVvTSbxkh6hzXoBhps-UXWGN-klPy"
              width={40}
              height={40}
              alt="logo"
              priority
            />
            {isExpanded && (
              <p className="text_2" style={{ color: 'white', margin: '0 8px' }}>
                DigiMark
              </p>
            )}
          </div>
          <div className="toggleBtn" onClick={toggleNavbar}>
            {isExpanded ? <SVG_left h={14} w={14} c="white" /> : <SVG_right h={14} w={14} c="white" />}
          </div>
        </div>

        {/* Menu */}
        <div className="menuList">
          {menuItems.map((item, index) => (
            <Tooltip title={item.label} key={index} placement="right">
              <Link
                href={item.link}
                className={`
                  navItem
                  ${isExpanded ? 'navItemExpanded' : ''}
                  ${pathname === item.link ? 'active' : ''}
                `}
              >
                <div className={`${isExpanded ? 'iconLeftExpanded' : ''}`}>
                  {item.icon}
                </div>
                {isExpanded && <p className="navItemLabel">{item.label}</p>}
              </Link>
            </Tooltip>
          ))}

          {/* Mục Tìm kiếm */}
          {/* <Tooltip title="Tìm kiếm" placement="right">
            <div
              className={`
                navItem
                ${isExpanded ? 'navItemExpanded' : ''}
                ${searchOpen ? 'active' : ''}
              `}
              style={{ cursor: 'pointer' }}
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <div className={`${isExpanded ? 'iconLeftExpanded' : ''}`}>
                <SearchRoundedIcon />
              </div>
              {isExpanded && <p className="navItemLabel">Tìm kiếm</p>}
            </div>
          </Tooltip> */}
        </div>

        {/* Khu vực cài đặt/đăng xuất */}
        <div className="settingsContainer">
          <div
            className={`navItem ${isExpanded ? 'navItemExpanded' : ''}`}
            style={{ cursor: 'pointer' }}
            onClick={() => setOpen(true)}
          >
            <div className={`${isExpanded ? 'iconLeftExpanded' : ''}`}>
              <PersonRoundedIcon />
            </div>
            {isExpanded && <p className="navItemLabel">Đăng xuất</p>}
          </div>
        </div>
      </div>

      {/* Backdrop (loading xoay) */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }}
        open={l}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* Dialog - thông tin profile / đăng xuất */}
      <MyDialog open={open} data={data} onClose={() => setOpen(false)} />

      {/* 
        Search Overlay + Search Panel 
        Khi searchOpen = true, hiển thị cả overlay + panel 
      */}
      {searchOpen && (
        <>
          {/* Lớp phủ đen toàn màn hình khi mở tìm kiếm */}
          <div
            className="searchOverlay"
            onClick={() => setSearchOpen(false)}
          />

          {/* Khung tìm kiếm nằm trên lớp phủ, có thể tương tác */}
          <div className={`searchPanel ${isExpanded ? 'searchPanelExpanded' : ''}`}>
            <div className="searchHeader" style={{ borderBottom: 'thin solid var(--border)', padding: 24 }}>
              <p className='text_3' style={{ marginBottom: 19 }}>Tìm kiếm người dùng</p>
              <TextField id="outlined-basic" label="Tìm kiếm" variant="outlined" size='small' sx={{ width: '100%' }} />
            </div>
            <div className="searchContent">
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '12px 24px' }} className={air.user}>
                <Avatar></Avatar>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <p className='text_4'>Nguyen Văn A</p>
                  <p className='text_4_m'>Điểm đánh giá công việc: 0</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* CSS */}
      <style jsx global>{`
        .overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          z-index: 5;
        }
        .navbarContainer {
          width: 70px;
          border-right: 1px solid var(--border);
          height: 100vh;
          background-color: var(--main);
          color: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: fixed;
          left: 0;
          transition: width 0.3s ease;
          z-index: 10;
        }
        .navbarExpanded {
          width: 200px;
        }
        .navHeader {
          height: 70px;
          width: 100%;
          border-bottom: 1px solid var(--border);
          position: relative;
        }
        .logoWrapper {
          width: 70px;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease-out;
        }
        .logoWrapperExpanded {
          width: 200px;
        }
        .toggleBtn {
          position: absolute;
          right: -12px;
          top: 23px;
          border: 1px solid var(--border);
          background: var(--main);
          width: 24px;
          height: 24px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s ease-in-out;
        }
        .toggleBtn:hover {
          transform: scale(1.1);
        }
        .menuList {
          flex: 1;
          display: flex;
          flex-direction: column;
          width: 100%;
          margin-top: 8px;
        }
        .navItem {
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: background-color 0.2s ease;
          color: inherit;
          overflow: hidden;
          max-height: 48.8px;
        }
        .navItem:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }
        .navItem.active {
          background-color: rgba(255, 255, 255, 0.2);
        }
        .navItemExpanded {
          justify-content: flex-start;
        }
        .iconLeftExpanded {
          margin-right: 10px;
          margin-left: 8px;
        }
        .navItemLabel {
          margin-left: 10px;
          opacity: 0;
          animation: fadeIn 0.2s ease-out 0.2s forwards;
          color: white;
          width: max-content;
        }
        @keyframes fadeIn {
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .settingsContainer {
          border-top: 1px solid var(--border);
          width: 100%;
          padding: 10px 0;
        }

        /* Search Overlay */
        .searchOverlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          z-index: 8; /* để phía trên navbar (z-index:10), nhưng phía dưới searchPanel */
        }

        /* Search Panel */
        .searchPanel {
          position: fixed;
          top: 0;               /* Đẩy xuống dưới phần header nav */
          left: 70px;              /* Khi nav = 70px */
          width: 430px;
          height: 100%;
          background-color: #fff;
          color: #000;
          z-index: 9;             /* Cao hơn .searchOverlay (49) */
          transition: left 0.3s ease, width 0.3s ease;
        }
        .searchPanelExpanded {
          left: 200px;             /* Khi nav mở rộng 200px */
          width: calc(100% - 200px);
        }
        .searchHeader {
          margin-bottom: 16px;
        }
        .searchContent {
          /* Tùy ý thêm style hiển thị nội dung search */
        }
      `}</style>
    </>
  );
}
