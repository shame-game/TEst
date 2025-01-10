'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1';
import Box from '@mui/material/Box';
import AddBoxRoundedIcon from '@mui/icons-material/AddBoxRounded';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import fetchApi from '@/utils/fetchApi';
import { Re_Group_Read_All } from '@/data/getdata';
import { useRouter } from 'next/navigation';
import { setValueInpue } from '@/function';

export default function Taskmore_Create({ type }) {
  let typetask = setValueInpue(type, 'name', '_id')
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const fields = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên công việc',
      required: true,
    },
    {
      type: 'select',
      name: 'type',
      label: 'Loại công việc',
      options: typetask,
      required: true,
    },
    {
      type: 'date',
      name: 'deadline',
      label: 'Hạn chót',
      required: true,
    },
    
    {
      type: 'input',
      name: 'checker',
      label: 'Liên hệ',
      required: true,
    },
    {
      type: 'input',
      name: 'linkDrive',
      label: 'Link tài nguyên (nếu có)',
    },
    {
      type: 'textarea',
      name: 'detail',
      label: 'Mô tả công việc',
      required: true,
    },
    {
      type: 'textarea',
      name: 'request',
      label: 'Yêu cầu',
      required: true,
    },
    {
      type: 'textarea',
      name: 'interest',
      label: 'Quyền lợi',
      required: true,
    },
  ];

  const handleSave = async (data) => {
    setIsLoading(true)
    try {
      await fetchApi('/group_c', { method: 'POST', body: JSON.stringify(data) });
      route.refresh()
      Re_Group_Read_All()
    } catch (error) { console.log(error) }
    setIsLoading(false)
  };

  return (
    <>
      <Box sx={{ width: 'max-content', height: '100%' }}>
        <Popup_Form
          button={
            <div className='flex_center' style={{ height: 39, background: 'white', p: 0, borderRadius: 3, cursor: 'pointer', color: 'var(--main)', padding: '0 16px', gap: 8 }} >
              <AddBoxRoundedIcon sx={{ color: 'var(--main)', fontSize: 18 }} /> Tạo công việc
            </div>
          }
          title="Tạo việc làm thêm"
          fields={fields}
          onSave={handleSave}
        />
      </Box>
      <Backdrop
        sx={{ color: '#fff', zIndex: 99 }}
        open={isLoading} >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
