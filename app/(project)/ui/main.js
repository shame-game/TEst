'use client';
import { useState } from 'react';
import Box from '@mui/material/Box';
import CollectionsBookmarkRoundedIcon from '@mui/icons-material/CollectionsBookmarkRounded';
import BookmarkAddedRoundedIcon from '@mui/icons-material/BookmarkAdded';
import LocalLibraryRoundedIcon from '@mui/icons-material/LocalLibrary';
import TextField from '@mui/material/TextField';
import React from 'react';
import Link from 'next/link';
import Project_Create from '../ui/create'
import Grid from "@mui/material/Grid"
import { Re_Project_Read_User } from '@/data/getdata';

export default function CourseSideBar({ datax = [], department, user, token }) {
  const [data, setdata] = useState(datax);
  const [tabValue, setTabValue] = useState(0);
  const courseCounts = data ? data.reduce(
    (counts, e) => {
      counts.inProgress += 1;
      return counts;
    },
    { inProgress: 0, completed: 0, program: 0, review: 0 }
  ) : null
  const tabs = [
    {
      label: 'Dự án đang thực hiện',
      icon: <CollectionsBookmarkRoundedIcon />,
      count: data ? courseCounts.inProgress : 0,
      status: tabValue === 0,
      onClick: () => setTabValue(0),
      content: (
        <>
          {courseCounts ? courseCounts.inProgress ? (
            <CourseWrapCoursePresent data={data.filter((item) => !item.Status)} department={department} />
          ) : (
            <None />
          ) : (
            <None />
          )}
        </>
      ),
    },
    {
      label: 'Dự án hoàn thành',
      icon: <BookmarkAddedRoundedIcon />,
      count: data ? courseCounts.completed : 0,
      status: tabValue === 1,
      onClick: () => setTabValue(1),
      content: (
        <>
          {/* {data_book.allBook.length ? <SearchBar data_book={data_book} status={true} /> : <SearchBar data_book={data_book} status={false} />} */}
          {courseCounts ? courseCounts.completed ? (
            <CourseWrapCoursePresent
              data={data.filter(
                (item) => item.Status && item.Type === 'AI Robotic'
              )}
            />
          ) : (
            <None />
          ) : <None />}
        </>
      ),
    },
    {
      label: 'Dự án trễ',
      icon: <LocalLibraryRoundedIcon />,
      count: data ? courseCounts.program : 0,
      status: tabValue === 2,
      onClick: () => setTabValue(2),
      content: courseCounts ? courseCounts.program ? <>Có tồn tại</> : <None /> : <None />,
    },
    {
      label: 'Dự án trễ',
      icon: <LocalLibraryRoundedIcon />,
      count: data ? courseCounts.review : 0,
      status: tabValue === 3,
      onClick: () => setTabValue(3),
      content: (
        <>
          {courseCounts ? courseCounts.completed ? (
            <CourseWrapCoursePresent
              data={data.filter(
                (item) => item.Type === 'Trial Class'
              )}
            />
          ) : (
            <None />
          ) : (
            <None />
          )}
        </>
      ),
    },
  ];

  return (
    <div style={{ height: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          borderRadius: '8px',
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
          p: 2,
          backgroundColor: 'white',
          mb: 2
        }}
      >
        {tabs.map((tab, index) => (
          <Box key={index} onClick={tab.onClick} sx={{ flex: 1 }}>
            <Nav
              icon={tab.icon}
              title={tab.label}
              sl={tab.count}
              status={tab.status}
            />
          </Box>
        ))}
      </Box>
      <SearchBar data={data} department={department} user={user} token={token} />
      <Box
        sx={{
          flex: 1, overflow: 'hidden', overflowY: 'auto'
        }}
        className='Wrap_Scroll_n'
      >
        {tabs[tabValue].content}
      </Box>
    </div>
  );
}

function SearchBar({ data, department, user, token }) {

  return (
    <Box
      sx={{
        display: 'flex',
        borderRadius: '8px',
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
        p: 2,
        backgroundColor: 'white',
        mb: 2,
        justifyContent: 'space-between',
      }}
    >
      <TextField
        label="Tìm kiếm"
        variant="outlined"
        size="small"
        sx={{ mr: 2, width: '400px', color: 'var(--main)' }}
      />
      <div style={{ display: 'flex', gap: 16 }}>
        <p className='text_4_m' style={{
          padding: '8px 16px', background: 'var(--main)', borderRadius: 3, color: 'white', display: 'flex',
          alignItems: 'center', cursor: 'pointer'
        }} onClick={() => {
          Re_Project_Read_User()
          window.location.reload()
        }}>Tải lại</p>
        {user.role == 'Quản lý' ? <Project_Create data={data} department={department} user={user} token={token} /> : null}
      </div>
    </Box>
  );
}

export function CourseWrapCoursePresent({ data, department }) {
  return (
    <Grid container spacing={2}>
      {data.map((e, index) => {
        let depa;
        for (let i in department) {
          if (department[i]._id == e.department) {
            depa = department[i]
          }
        }
        return (
          <Grid key={index} item xs={3} sx={{ display: 'flex', flexDirection: 'column' }}>
            <AIR_BoxCourse data={e} department={depa} />
          </Grid>)
      })}
    </Grid>
  )
}


export function AIR_BoxCourse({ data, department }) {
  const styles = {
    wrap: {
      background: 'white',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s linear',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      cursor: 'pointer',
      width: '100%'
    },
    wrapHover: {
      boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px',
    },
    title: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '16px',
    },
    titleText1: {
      fontWeight: 'bold',
      color: 'var(--text)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '20px',
    },
    badge: {
      background: '#ffe5e5',
      color: '#ff4d4f',
      fontSize: '14px',
      padding: '2px 6px',
      borderRadius: '4px',
    },
    description: {
      color: 'var(--text_400)',
      fontSize: '16px',
      display: '-webkit-box',
      WebkitLineClamp: 1,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
    },
    flexRow: {
      display: 'flex',
      gap: '5px',
      marginBottom: '3px',
    },
    text: {
      color: 'var(--text)',
    },
    textLight: {
      color: 'var(--text_400)',
    },
  };

  return (
    <Link href={`/project/${data._id}`}>
      <div
        style={styles.wrap}
        onMouseOver={(e) => (e.currentTarget.style.boxShadow = styles.wrapHover.boxShadow)}
        onMouseOut={(e) => (e.currentTarget.style.boxShadow = styles.wrap.boxShadow)}
      >
        <div style={styles.title}>
          <div style={{ flex: 1 }}>
            <div style={styles.titleText1}>
              <p style={{ marginBottom: 6 }}>{data.name}</p>
              <p style={styles.badge}>{department.name}</p>
            </div>
            <p style={styles.description}>{data.description}</p>
          </div>
        </div>
        <div>
          <div style={styles.flexRow}>
            <span style={styles.text}>
              Thời gian bắt đầu: {data.createdAt.split('T')[0].slice(-2)}/
              {data.createdAt.split('T')[0].slice(-5, -3)}/{data.createdAt.split('T')[0].slice(0, 4)}
            </span>
          </div>
          <div style={styles.flexRow}>
            <span style={styles.text}>Số lượng quản lý: {data.leader.length}</span>
            <span style={styles.textLight}>Thành viên</span>
          </div>
          <div style={styles.flexRow}>
            <span style={styles.text}>Số lượng thành viên: {data.members.length}</span>
            <span style={styles.textLight}>Thành viên</span>
          </div>
          <div style={styles.flexRow}>
            <span style={styles.text}>Trạng thái dự án: {data.status}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function Nav({ status, icon, title, sl }) {
  return (
    <>
      {status ?
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          borderRight: '1px solid #e5e6e8',
          backgroundColor: 'var(--main)',
          py: 1,
          borderRadius: '6px',
          color: 'var(--main)',
        }}>
          <Box sx={{ ml: '24px' }}>
            <Box sx={{ fontWeight: 'bold', fontSize: '32px', color: 'white' }}>{sl}</Box>
            <Box sx={{ color: 'white' }}>{title}</Box>
          </Box>
          <Box
            sx={{
              p: 1,
              borderRadius: '3px',
              backgroundColor: 'var(--background)',
              mr: '24px'
            }} height={40} className="flexCenter">
            {icon}
          </Box>
        </Box> :
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          borderRight: '1px solid #e5e6e8',
          cursor: 'pointer',
          py: 1,
        }}>
          <Box sx={{ ml: '24px' }}>
            <Box sx={{ fontWeight: 'bold', fontSize: '32px', color: 'vamColor.text_Title' }}>{sl}</Box>
            <Box sx={{ color: 'text.secondary' }}>{title}</Box>
          </Box>
          <Box
            sx={{
              p: 1,
              borderRadius: '3px',
              backgroundColor: 'vamColor.background',
              mr: '24px'
            }} height={40} className="flexCenter">
            {icon}
          </Box>
        </Box>}
    </>

  )
}


export function None() {
  return (
    <div style={{ height: "60%", flexDirection: 'column' }} className='flexCenter'>
      <h3 className='Title_Popup'>Không có dự án nào để hiển thị</h3>
      <p style={{ color: 'red' }}>(Chỉ những dự án bạn có tham gia mới được hiển thị)</p>
    </div>
  )
}