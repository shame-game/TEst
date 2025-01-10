'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1';
import { Snackbar, } from '@mui/material';
import EditNoteIcon from '@mui/icons-material/EditNote';
import MuiAlert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { Re_Tool_Read_All } from '@/data/getdata';
import { useRouter } from 'next/navigation';


export default function Tool_update({ datax, data }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const handleCloseSnackbar = () => { setOpenSnackbar(false) };

  const handleSave = async (data) => {
    data.id = datax
    setIsLoading(true)
    const response = await fetch('/api/tool_u', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    if (result.air === 2) {
     
      router.refresh()
      Re_Tool_Read_All()
      setIsLoading(false)
    } else {
      setIsLoading(false)
      setOpenSnackbar(true);
    }
  };

  const fields = [
    {
      type: 'input',
      name: 'Name',
      label: 'Tên tool',
      defaultValue: data.Name
    },
    {
      type: 'input',
      name: 'Description',
      label: 'Mô tả',
      defaultValue: data.Description
    },
    {
      type: 'input',
      name: 'Image',
      label: 'Đường dẫn hình ảnh',
      defaultValue: data.Image
    },
    {
      type: 'input',
      name: 'Tool',
      label: 'Đường dẫn tool',
      defaultValue: data.Tool
    }, {
      type: 'input',
      name: 'Tag',
      label: 'Tag',
      defaultValue: data.Tag
    },
  ];

  return (
    <>
      <Box sx={{ width: 'max-content', height: '100%' }}>
        <Popup_Form
          button={
            <Button
              sx={{
                position: 'absolute', top: 8, right: 8, minWidth: 28, minHeight: 28, width: 28, height: 28, backgroundColor: 'primary.main', borderRadius: 1, color: 'white',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              }}
            >
              <EditNoteIcon />
            </Button>
          }
          title="Cập nhập dự án"
          fields={fields}
          onSave={handleSave}
        />
      </Box>

      <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <MuiAlert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          Lỗi khi cập nhập
        </MuiAlert>
      </Snackbar>
    </>
  );
}