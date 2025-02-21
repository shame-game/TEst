'use client'

import { useState } from 'react';
import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { formatDateToDDMMYYYY, getFtoF } from '@/function';
import fetchApi from '@/utils/fetchApi';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import { Autocomplete, TextField } from "@mui/material";
import Detail from './detailTask';
import Noti from '@/components/(big)/noti';

export default function Check({ open, onClose, data, type = [], users, me }) {
  const [openDialog, setOpenDialog] = useState(false);

  // Thông báo hiển thị khi tháo tác
  const [noti, setnoti] = useState(false);
  const [status, setsnoti] = useState(false)
  const [mes, setmnoti] = useState('')

  const handleCloseDialog = () => { setOpenDialog(false) };

  const [point, setpoint] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [job, setjob] = useState(null)
  const options = Array.from({ length: 11 }, (_, i) => i.toString());
  const [value, setValue] = useState('0');

  data = data.filter(t => !t.status)

  const check = async () => {
    setIsLoading(true)
    let g = await fetch('/api/taskmore_check', {
      method: 'POST',
      body: JSON.stringify({ id: job._id, point: value })
    })
    g = await g.json()
    if (g.air == 2) {
      setpoint(false)
      setsnoti(true)
      setmnoti(g.mes)
      setnoti(true)
    } else {
      setpoint(false)
      setsnoti(false)
      setmnoti(g.mes)
      setnoti(true)
    }
    setIsLoading(false)
  }
  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <p style={{ padding: 16 }} className='text_3'>Các công việc chờ duyệt</p>
        <DialogContent dividers className="Wrap_Scroll" sx={{ background: 'var(--background)', height: 300, maxHeight: 500 }}>
          {data.length === 0 ? (
            <div className='flex_center' style={{ height: '100%' }}>
              <p className='text_3_m'>Không có công việc nào chờ duyệt.</p>
            </div>
          ) : (
            data.map((job, idx) => {
              const typeName = getFtoF(job.type, type, '_id')[0].name || 'N/A';
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: 16,
                    boxShadow: 'rgba(0, 0, 0, 0.16) 0px 1px 4px',
                    marginBottom: 16,
                    background: 'white'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <p className="text_4_m">
                      <strong>Tên công việc: </strong> {job.name}  </p>
                    <p className="text_4_m">
                      <strong>Hạn thực hiện: </strong>{formatDateToDDMMYYYY(job.deadline)}
                    </p>
                    <p className="text_4_m"> <strong>Loại công việc: </strong>{typeName} </p>
                    <p className="text_4_m"> <strong>Người đăng tải: </strong>{getFtoF(job.createdBy, users, '_id')[0].Name} </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div
                      onClick={() => {
                        setjob(job)
                        setOpenDialog(true)
                      }}
                      style={{
                        alignItems: 'center',
                        display: 'flex',
                        gap: 6,
                        height: 'max-content',
                        fontSize: '14px',
                        padding: 8,
                        background: '#00c163',
                        color: 'white',
                        borderRadius: 3,
                        cursor: 'pointer'
                      }}
                    >
                      <InfoIcon sx={{ fontSize: 18 }} />
                      Chi tiết
                    </div>
                    <div
                      onClick={() => {
                        setjob(job)
                        setpoint(true)
                      }}
                      style={{
                        alignItems: 'center',
                        display: 'flex',
                        gap: 6,
                        height: 'max-content',
                        fontSize: '14px',
                        padding: 8,
                        background: 'var(--main)',
                        color: 'white',
                        borderRadius: 3,
                        cursor: 'pointer'
                      }}
                    >
                      <CheckCircleIcon sx={{ fontSize: 18 }} />
                      Duyệt
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Đóng</Button>
        </DialogActions>
      </Dialog>
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      <Dialog open={point} onClose={() => setpoint(false)} fullWidth maxWidth="sm">
        <div>
          <p className='text_3' style={{ padding: 18, borderBottom: 'thin solid var(--border)' }}>Đánh giá công việc</p>
          <div style={{ padding: 12 }}>
            <Autocomplete
              value={value}
              onChange={(event, newValue) => { if (newValue !== null) { setValue(newValue) } }}
              disableClearable
              options={options}
              renderInput={(params) => <TextField size='small' {...params} label="Chọn điểm" />}
              sx={{ width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: 12, borderTop: 'thin solid var(--border)' }}>
            <p onClick={() => setpoint(false)} style={{ cursor: 'pointer', padding: '8px 12px', background: '#a0a0a0', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'>Quay lại</p>
            <p style={{ cursor: 'pointer', padding: '8px 12px', background: '#119500', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'
              onClick={check} >Tiếp tục</p>
          </div>
        </div>
      </Dialog>
      <Noti open={noti} onClose={() => {
        setnoti(false)
        window.location.reload()
      }} status={status} mes={mes} />
      <Detail open={openDialog} onClose={handleCloseDialog} jobData={job} datauser={users} me={me} />
    </>
  );
}
