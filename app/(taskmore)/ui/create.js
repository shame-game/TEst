'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1';
import Box from '@mui/material/Box';
import AddBoxRoundedIcon from '@mui/icons-material/AddBoxRounded';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import fetchApi from '@/utils/fetchApi';
import { useRouter } from 'next/navigation';
import { setValueInpue } from '@/function';
import { Re_Task_Read_More } from '@/data/getdata';

export default function Taskmore_Create({ type, user }) {
  let typetask = setValueInpue(type, 'name', '_id')
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);

  let fields = [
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
      name: 'linkDrive',
      label: 'Link tài nguyên (nếu có)',
    },
    {
      type: 'input',
      name: 'contact',
      label: 'Liên hệ',
      defaultValue: user.user.Phone,
      required: true,
    },
    {
      type: 'textarea',
      name: 'description',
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
    },
  ];

  if (user.id == '67623f92ff4cbf036c3ef47d' || user.id == '676293c6a02efb6bb7f8c219' ) {
    fields = fields.concat({
      type: 'select',
      name: 'point',
      label: 'Đánh giá công việc',
      required: true,
      defaultValue: 0,
      options: [
        { label: 0, value: 0 },
        { label: 1, value: 1 },
        { label: 2, value: 2 },
        { label: 3, value: 3 },
        { label: 4, value: 4 },
        { label: 5, value: 5 },
        { label: 6, value: 6 },
        { label: 7, value: 7 },
        { label: 8, value: 8 },
        { label: 9, value: 9 },
        { label: 10, value: 10 }
      ],
    })
  }

  const handleSave = async (data) => {
    data.createdBy = user.id
    setIsLoading(true)
    try {
      await fetchApi('/taskmore_c', { method: 'POST', body: JSON.stringify(data) });
      Re_Task_Read_More()
      route.refresh()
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
