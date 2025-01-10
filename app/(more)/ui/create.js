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

export default function Group_Create({ }) {
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const fields = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên nhóm',
      required: true,
    },
    {
      type: 'input',
      name: 'id',
      label: 'id',
      required: true,
    },
    {
      type: 'input',
      name: 'link',
      label: 'Link tham gia',
      required: true,
    }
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
              <AddBoxRoundedIcon sx={{ color: 'var(--main)', fontSize: 18 }} /> Thêm nhóm Zalo
            </div>
          }
          title="Tạo thêm nhóm Zalo"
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
