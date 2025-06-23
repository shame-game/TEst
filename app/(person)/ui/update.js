'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1'
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import { Role_user } from '@/data/datal';
import fetchApi from '@/utils/fetchApi';
import { useRouter } from 'next/navigation';
import { Re_User_Read_All } from '@/data/getdata';

export default function Personnal_Update_User({ data }) {
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const data_role = Role_user()
  let user_role = data_role.filter((t) => t.value == data.roles[1]) || 'Không xác định'
  if (user_role.length > 0) {
    user_role = user_role[0].value
  }
  const fields = [
    {
      type: 'select',
      name: 'role',
      label: 'Thay đổi quyền người dùng',
      required: true,
      defaultValue: user_role,
      options: data_role,
    },
  ];
  const handleSave = async (datas) => {
    datas.id = data.Email
    setIsLoading(true)
    try {
      await fetchApi('/user_u_role', { method: 'PUT', body: JSON.stringify(datas) });
      Re_User_Read_All()
      route.refresh()
    } catch (error) { console.log(error) }
    setIsLoading(false)
  };

  return (
    <>
      <Popup_Form
        button={<div className='wrapicon' style={{background:''}}>{edits}</div>}
        title={"Chỉnh sửa quyền " + data.Name}
        fields={fields}
        onSave={handleSave}
      />
      <Backdrop
        sx={{ color: '#fff', zIndex: 99 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
const edits = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width={18} height={16} fill='var(--text)'>
    <path d="M224 64c-44.2 0-80 35.8-80 80l0 48 240 0c35.3 0 64 28.7 64 64l0 192c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 256c0-35.3 28.7-64 64-64l16 0 0-48C80 64.5 144.5 0 224 0c57.5 0 107 33.7 130.1 82.3c7.6 16 .8 35.1-15.2 42.6s-35.1 .8-42.6-15.2C283.4 82.6 255.9 64 224 64zm32 320c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0z" /></svg>
)
