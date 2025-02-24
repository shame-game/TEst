'use client';

import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import { useRouter } from 'next/navigation';
import fetchApi from '@/utils/fetchApi';
import { Re_Task_Read_One } from '@/data/getdata';
import { convertTime, getFtoF } from '@/function';
import { Autocomplete, TextField } from "@mui/material";

export default function Checkdone({ datauser, open, onClose, data, loading, id }) {

  const [point, setpoint] = useState(false)
  const router = useRouter()
  const options = Array.from({ length: 11 }, (_, i) => i.toString());
  const [value, setValue] = useState('0');


  const check = async (bt, subId, done) => {
    if (done != bt && data.checkdone?.length != 0) {
      alert(bt ? 'Công việc này đã kiểm duyệt trước đó!' : 'Công việc này đã được hủy kiểm duyệt trước đó!');
    } else {
      loading(true)
      try {
        let body = {
          subId,
          id: data._id,
          point: bt ? Number(value) : -data.checkdone[data.checkdone?.length - 1].point,
          status: bt
        }
        await fetchApi('/check_clone', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        Re_Task_Read_One(id)
        router.refresh();
        setpoint(false)
        onClose()
      } catch (error) {
        console.log(error);
      }
      loading(false)
    }
  };
  let statuscheck = false
  if (data.checkdone) {
    statuscheck = data.checkdone?.length === 0 ? false : !data.checkdone[data.checkdone?.length - 1].status
  }

  const offpoint = () => setpoint(false)


  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <p className='text_3' style={{ padding: 18, borderBottom: 'thin solid var(--border)' }}>Kiểm duyệt công việc</p>
      <div style={{ height: 300, background: 'var(--background)', overflow: 'hidden', overflowY: 'auto' }} className='Wrap_Scroll'>
        {data.checkdone?.length === 0 ? (
          <div style={{ height: '100%', width: '100%' }} className="flex_center">
            <p className="text_4_m">Công việc này chưa từng kiểm duyệt trước đây!</p>
          </div>
        ) : <>
          {data.checkdone?.slice().reverse().map((t, index) => {
            let status = t.status ? 'Đã duyệt' : 'Đã hủy duyệt'
            let checkBy = getFtoF(t.checkBy, datauser, '_id')[0]
            return (
              <div key={index}>
                {index == 0 ? <p className='text_4_m' style={{ padding: 12 }}>Trạng thái hiện tại</p> : null}
                <div style={{
                  padding: 12, border: 'thin solid var(--border)', gap: 3, display: 'flex', flexDirection: 'column',
                  background: t.status ? '#d6ffd6' : '#ffe3e3'
                }}>
                  <p className='text_4_m'><strong>Người kiểm duyệt:</strong> {checkBy.Name}</p>
                  <p className='text_4_m'><strong>{status} vào lúc:</strong> {convertTime(t.checkAt)}</p>
                  <p className='text_4_m'><strong>Đánh giá công việc: </strong>{t.point}*</p>
                </div>
                {index == 0 ? <p className='text_4_m' style={{ padding: 12 }}>Lịch sử kiểm duyệt</p> : null}
              </div>
            )
          })}
        </>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: 12, borderTop: 'thin solid var(--border)' }}>
        <p onClick={onClose} style={{ cursor: 'pointer', padding: '8px 12px', background: '#a0a0a0', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'>Thoát</p>
        <div style={{ display: 'flex', gap: 12 }}>
          {data.checkdone?.length != 0 ? <p style={{ cursor: 'pointer', padding: '8px 12px', background: '#bf1212', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'
            onClick={() => { check(false, data._id, statuscheck) }}>
            Hủy duyệt</p> : null}
          <p style={{ cursor: 'pointer', padding: '8px 12px', background: '#119500', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'
            onClick={() => {
              if (data.publist) {
                setValue(0)
                check(true, data._id, statuscheck)
              } else { setpoint(true) }

            }}  >Duyệt</p>
        </div>
      </div>
      <Dialog open={point} onClose={offpoint} fullWidth maxWidth="sm">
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
            <p onClick={offpoint} style={{ cursor: 'pointer', padding: '8px 12px', background: '#a0a0a0', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'>Quay lại</p>
            <p style={{ cursor: 'pointer', padding: '8px 12px', background: '#119500', borderRadius: 3, color: 'white', fontWeight: 400 }} className='text_4'
              onClick={() => { check(true, data._id, statuscheck) }} >Tiếp tục</p>
          </div>
        </div>
      </Dialog>
    </Dialog >
  );
}

