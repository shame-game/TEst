'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import fetchApi from '@/utils/fetchApi';
import { useRouter } from 'next/navigation';
import Tooltip from '@mui/material/Tooltip';
import IconButton from "@mui/material/IconButton";
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { setValueInpue } from '@/function';
import { Re_Project_Read_One, Re_Project_Read_User } from '@/data/getdata';

export default function Update({ noti, id, d }) {
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const fields = [
    {
      type: 'select',
      name: 'noti',
      label: 'Chọn nhóm thông báo',
      options: setValueInpue(d, 'name', '_id'),
      defaultValue: d.filter(t => t.id == noti)[0]._id,
      required: true
    }
  ];

  const handleSave = async (data) => {
    data.noti = d.filter(t => t._id == data.noti)[0]
    data.id = id
    setIsLoading(true)
    fetchApi('/p_updatenoti', { method: 'POST', body: JSON.stringify(data) })
    Re_Project_Read_One(id)
    Re_Project_Read_User()
    route.refresh()
    setIsLoading(false)
  };

  return (
    <>
      <Box sx={{ width: 'max-content', height: '100%' }}>
        <Popup_Form
          button={
            <Tooltip title="Chỉnh sửa">
              <IconButton size="small">
                <EditRoundedIcon sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>
          }
          title="Chỉnh sửa nhóm Zalo"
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
