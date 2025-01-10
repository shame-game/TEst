'use client'
import React, { useState } from 'react';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import Tooltip from '@mui/material/Tooltip';
import IconButton from "@mui/material/IconButton";
import fetchApi from '@/utils/fetchApi';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import { Re_Group_Read_All } from '@/data/getdata';
import { useRouter } from 'next/navigation';

export default function Delete({ id }) {
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);

  const deleteG = async () => {
    setIsLoading(true)
    fetchApi('/group_d', { method: 'DELETE', body: JSON.stringify({ id }) })
    Re_Group_Read_All()
    route.refresh()
    setIsLoading(false)
  }

  return (
    <>
      <Tooltip title="Xóa nhóm" >
        <IconButton size="small" onClick={deleteG}>
          <DeleteRoundedIcon sx={{ fontSize: 22 }} />
        </IconButton>
      </Tooltip>
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  )
}