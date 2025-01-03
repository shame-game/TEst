'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/Extensions_UI/Popup_Form';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import CreateIcon from '@mui/icons-material/Create';
import fetchApi from '@/utils/API_suport/fetchData';
import { useRouter } from 'next/navigation';

export default function Project_ID_Update({ data, user }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const fields = [
    {
      type: 'select',
      name: 'role',
      label: 'Vai trò',
      required: true,
      options: [
        { label: 'Thành viên', value: 2 },
        { label: 'Quản lý', value: 1 }
      ],
    }
  ];

  // Hàm xử lý lưu
  const handleSave = async (datax) => {
    datax.targetUserId = data._id;
    datax.projectId = data._id;
    setIsLoading(true);
    try {
      await fetchApi('/changeRole', {
        method: 'POST',
        body: JSON.stringify(datax),
      });
      router.refresh()
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Box sx={{ width: 'max-content', height: '100%' }}>
        <Popup_Form
          button={
            <IconButton size="small">
              <CreateIcon sx={{ font: '20px' }} />
            </IconButton>
          }
          title="Chỉnh sửa quyền"
          fields={fields}
          onSave={handleSave}
        />
      </Box>
      <Backdrop
        sx={{ color: '#fff', zIndex: 99 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
