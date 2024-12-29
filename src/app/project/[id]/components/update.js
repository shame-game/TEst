'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/Extensions_UI/Popup_Form';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import { setValueInpue } from '@/app/function';
import CreateIcon from '@mui/icons-material/Create';
import fetchApi from '@/utils/API_suport/fetchData';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';

export default function Project_ID_Update({ department, data, status }) {
  const router = useRouter();
  const pathname = usePathname();

  // Chuẩn bị dữ liệu
  department = setValueInpue(department, 'name', '_id');
  status = status.map((t) => ({ label: t, value: t }));

  const [isLoading, setIsLoading] = useState(false);

  // Định nghĩa các trường form
  const fields = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên dự án',
      required: true,
      defaultValue: data.name,
    },
    {
      type: 'select',
      name: 'department',
      label: 'Phòng ban',
      required: true,
      defaultValue: data.department,
      options: department,
    },
    {
      type: 'select',
      name: 'piority',
      label: 'Sự ưu tiên',
      required: true,
      defaultValue: data.piority,
      options: [
        { label: '1', value: '1' },
        { label: '2', value: '2' },
        { label: '3', value: '3' },
        { label: '4', value: '4' },
      ],
    },
    {
      type: 'select',
      name: 'status',
      label: 'Trạng thái',
      required: true,
      defaultValue: data.status,
      options: status,
    },
    {
      type: 'textarea',
      name: 'description',
      label: 'Mô tả dự án',
      required: true,
      defaultValue: data.description,
    },
  ];

  // Hàm xử lý lưu
  const handleSave = async (datax) => {
    datax.id = data._id; // Gán ID dự án
    setIsLoading(true);
    try {
      await fetchApi('/project_update', {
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
          title="Sửa thông tin dự án"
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
