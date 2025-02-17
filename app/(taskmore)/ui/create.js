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
    // {
    //   type: 'select',
    //   name: 'point',
    //   label: 'Quyền lợi (Điểm)',
    //   options: [
    //     { label: ' 1 điểm', value: 1 },
    //     { label: ' 2 điểm', value: 2 },
    //     { label: ' 3 điểm', value: 3 },
    //     { label: ' 4 điểm', value: 4 },
    //     { label: ' 5 điểm', value: 5 },
    //     { label: ' 6 điểm', value: 6 },
    //     { label: ' 7 điểm', value: 7 },
    //     { label: ' 8 điểm', value: 8 },
    //     { label: ' 9 điểm', value: 9 },
    //     { label: '10 điểm', value: 10 }
    //   ]
    //   ,
    //   required: true,
    // },
    {
      type: 'textarea',
      name: 'interest',
      label: 'Quyền lợi',
    },
  ];

  const handleSave = async (data) => {
    data.createdBy = user.id
    // alert('Chức năng này chưa hoàn thiện, vui lòng chờ...')
    console.log(data);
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
