'use client';

import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ExitToAppRoundedIcon from '@mui/icons-material/ExitToAppRounded';
import Avatar from '@mui/material/Avatar';
import air from './project.module.css';
import fetchApi from '@/utils/fetchApi';
import { Role_user } from '@/data/datal';

export default function MyDialog({ open, onClose, data }) {
  const [currentTab, setCurrentTab] = useState('general');
  const logout = async () => {
    await fetchApi('/logout', { method: 'POST' })
    window.location.reload()
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogContent style={{ display: 'flex', height: '95vh', padding: 0 }}>
        <div style={{
          width: 210,
          background: 'white',
          display: 'flex',
          flexDirection: 'column',
          borderRight: 'thin solid rgb(229, 229, 229)'
        }}>
          <p className="text_3" style={{ margin: 16 }}>Cài đặt</p>
          <div
            style={{ background: currentTab === 'general' ? 'var(--backm_1)' : 'transparent' }}
            className={`${air['account-tab']} ${currentTab === 'general' ? null : air['active']}`}
            onClick={() => setCurrentTab('general')}
          >
            <PersonOutlineRoundedIcon />
            Thông tin cá nhân
          </div>
          <div style={{
            height: 0.5, width: '90%',
            margin: '5px auto',
            background: 'var(--text)'
          }} />
          <div className={air.logout} onClick={logout}>
            <ExitToAppRoundedIcon /> Đăng xuất
          </div>
        </div>
        <div style={{ flex: 1, padding: '18px', position: 'relative', background: 'white' }}>
          <IconButton style={{ position: 'absolute', top: 10, right: 10 }} onClick={onClose}>
            <CloseRoundedIcon />
          </IconButton>
          <Infor data={data} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Infor({ data }) {
  const fullName = data.Name;
  const data_role = Role_user()
  const role = data_role.filter((t) => t.value == data.Role)[0].label
  const phoneNumber = data.Phone || 'Không có thông tin';
  const email = data.Email;
  const address = data.Address || 'Không có thông tin';
  const point = data.Point || 0

  return (
    <div style={{ height: '100%' }} className="scroll">
      <p className="text_3" style={{ paddingBottom: 14 }}>Thông tin cá nhân</p>

      {/* Vùng thông tin chung */}
      <div className='flex_col' style={{ gap: 12 }}>
        <div style={{
          display: 'flex',
          background: '#efefef',
          padding: 12,
          borderRadius: 8,
          gap: 12,
          alignItems: 'center'
        }}>
          <Avatar sx={{ height: 56, width: 56, cursor: 'pointer' }} />
          <div style={{ flex: 1 }}>
            <p className="text_4" style={{ marginBottom: 3 }}>{fullName}</p>
            <p className="text_4" style={{ fontWeight: 400, marginBottom: 3 }}>Điểm đánh giá công việc: {point}</p>
            <p className="text_4" style={{ fontWeight: 400 }}>Quyền: {role}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <p className='text_4' style={{ marginBottom: 5 }}>Số điện thoại</p>
            <p className='text_4_m' style={{ background: '#f7f7f7', padding: '6px 8px', borderRadius: 4 }}>{phoneNumber}</p>
          </div>
          <div style={{ flex: 2 }}>
            <p className='text_4' style={{ marginBottom: 5 }}>Email</p>
            <p className='text_4_m' style={{ background: '#f7f7f7', padding: '6px 8px', borderRadius: 4 }}>{email}</p>
          </div>
        </div>
        <div>
          <p className='text_4' style={{ marginBottom: 5 }}>Địa chỉ hiện tại</p>
          <p className='text_4_m' style={{ background: '#f7f7f7', padding: '6px 8px', borderRadius: 4 }}>{address}</p>
        </div>
      </div>

    </div>
  )
}
