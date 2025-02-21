'use client';

import { useState } from 'react';
import Popup_Form from '@/utils/form_1';
import Box from '@mui/material/Box';
import AddBoxRoundedIcon from '@mui/icons-material/AddBoxRounded';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import Noti from '@/components/(big)/noti';
import { useRouter } from 'next/navigation';
import { convertTime, formatDateToDDMMYYYY, setValueInpue, getFtoF } from '@/function';
import { Re_Task_Read_More } from '@/data/getdata';

export default function Taskmore_Create({ type, user, datauser }) {
  let typetask = setValueInpue(type, 'name', '_id')
  const route = useRouter()
  const [isLoading, setIsLoading] = useState(false);
  const [noti, setnoti] = useState(false);
  const [status, setsnoti] = useState(false)
  const [mes, setmnoti] = useState('')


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
      defaultValue: formatDateToDDMMYYYY(new Date()).slice(6) + '-' + formatDateToDDMMYYYY(new Date()).slice(3, 5) + '-' + formatDateToDDMMYYYY(new Date()).slice(0, 2)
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

  if (user.id == '67623f92ff4cbf036c3ef47d' || user.id == '676293c6a02efb6bb7f8c219') {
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
      let g = await fetch('/api/taskmore_c', { method: 'POST', body: JSON.stringify(data) });
      g = await g.json()
      if (g.air == 2) {
        setsnoti(true)
        setmnoti(g.mes)
        setnoti(true)
        senMesGroup(g.data)
      } else {
        setsnoti(false)
        setmnoti(g.mes)
        setnoti(true)
      }
      route.refresh()
      Re_Task_Read_More()
    } catch (error) { console.log(error) }
    setIsLoading(false)
  };

  // Gửi tin nhắn đến nhóm {id}
  const senMesGroup = async (jobData) => {
    let mes = `[📌 THÔNG BÁO CHỜ DUYỆT ĐĂNG TẢI CÔNG VIỆC 📌]
Tên công việc: ${jobData.name}
Mô tả công việc: ${jobData.description}
Yêu cầu: ${jobData.request}
Quyền lợi: ${jobData.interest}
Ngày hết hạn: ${convertTime(jobData.deadline)}
Người đăng tải: ${getFtoF(jobData.createdBy, datauser, '_id')[0].Name}
Liên hệ: ${jobData.contact}
Link duyệt: https://dm.s4h.edu.vn/task/mor_${jobData._id}`
    mes = encodeURIComponent(mes)
    await fetch(`https://script.google.com/macros/s/AKfycbzfF7flZWsBTPNcWEQHqcWfN2Tj3ITImiFpgD-e0PtPBWILuQWCMmyZ9R5uxK8N0lc8/exec?mes=${mes}&group=${'546395528005701301'}`)
  }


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
      <Noti open={noti} onClose={() => {
        setnoti(false)
        window.location.reload()
      }} status={status} mes={mes} />
    </>
  );
}
