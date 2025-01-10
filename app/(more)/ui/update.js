'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import fetchApi from '@/utils/fetchApi';
import { Re_Group_Read_All } from '@/data/getdata';
import { useRouter } from 'next/navigation';
import Tooltip from '@mui/material/Tooltip';
import IconButton from "@mui/material/IconButton";
import EditRoundedIcon from '@mui/icons-material/EditRounded';

export default function Update({ _id, id, name, link }) {
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const fields = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên nhóm',
      defaultValue: name,
      required: true,
    },
    {
      type: 'input',
      name: 'id',
      label: 'id',
      defaultValue: id,
      required: true,
    },
    {
      type: 'input',
      name: 'link',
      label: 'Link tham gia',
      defaultValue: link,
      required: true,
    }
  ];

  const handleSave = async (data) => {
    data._id = _id
    setIsLoading(true)
    try {
      await fetchApi('/group_u', { method: 'PUT', body: JSON.stringify(data) });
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
