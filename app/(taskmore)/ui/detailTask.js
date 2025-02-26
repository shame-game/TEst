'use client'

import { useState } from 'react';
import { Dialog, Box, Stack, Button } from '@mui/material';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';
import SourceRoundedIcon from '@mui/icons-material/SourceRounded';
import Image from 'next/image';
import { convertTime, formatDateToDDMMYYYY, getFtoF } from '@/function';
import Autocomplete from '@mui/material/Autocomplete';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import ContactsRoundedIcon from '@mui/icons-material/ContactsRounded';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';
import TextField from '@mui/material/TextField';
import Noti from '@/components/(big)/noti';

export default function Detail({ open, onClose, jobData, datauser, me }) {
  // Thông báo hiển thị khi tháo tác
  const [noti, setnoti] = useState(false);
  const [status, setsnoti] = useState(false)
  const [mes, setmnoti] = useState('')
  const [point, setpoint] = useState(false)
  const options = Array.from({ length: jobData?.point ? jobData.point + 1 : 11 }, (_, i) => i.toString());
  const [value, setValue] = useState('0');
  // Tính toán giai đoạn hiện tại của công việc
  let stage =
    jobData?.checkdone.some(t => t.status == 4) ? 5 :
      jobData?.done ? 4 : jobData?.doer ? 3 : jobData?.status ? 2 : 1
  const [isLoading, setIsLoading] = useState(false)
  const [opencliem, setopencliem] = useState(false)

  if (!jobData) return null;
  const page_me = me.id == jobData.createdBy
  let avt = getFtoF(jobData.createdBy, datauser, '_id')[0].Avt
  let statusmore = new Date(jobData.deadline) < new Date() ? 'Đã hết hạn' : 'Còn hiệu lực'

  const taskmore_claim = async () => {
    setIsLoading(true)
    let g = await fetch('/api/taskmore_claim', { method: 'POST', body: JSON.stringify({ id: jobData._id }) })
    g = await g.json()
    if (g.air == 2) {
      setsnoti(true)
      setmnoti(g.mes)
      setnoti(true)
    } else {
      setsnoti(false)
      setmnoti(g.mes)
      setnoti(true)
    }
    setIsLoading(false)
  }

  const check2 = async (t) => {
    setIsLoading(true)
    let g = await fetch('/api/taskmore_claim2', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: t.doer }) })
    g = await g.json()
    if (g.air == 2) {
      setopencliem(false)
      setsnoti(true)
      setmnoti(g.mes)
      setnoti(true)
    } else {
      setopencliem(false)
      setsnoti(false)
      setmnoti(g.mes)
      setnoti(true)
    }
    setIsLoading(false)
  }

  const taskmore_done = async () => {
    setIsLoading(true)
    let g = await fetch('/api/taskmore_done', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: jobData.doer }) })
    g = await g.json()
    if (g.air == 2) {
      setsnoti(true)
      setmnoti(g.mes)
      setnoti(true)
    } else {
      setsnoti(false)
      setmnoti(g.mes)
      setnoti(true)
    }
    setIsLoading(false)
  }

  const taskmore_checkdone = async () => {
    setIsLoading(true)
    if (jobData.sub) {
      let g = await fetch('/api/taskmore_checkdone', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: jobData.doer, point }) })
      g = await g.json()
      if (g.air == 2) {
        setsnoti(true)
        setmnoti(g.mes)
        setnoti(true)
      } else {
        setsnoti(false)
        setmnoti(g.mes)
        setnoti(true)
      }
    } else {
      let g = await fetch('/api/taskmore_checkdone', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: jobData.doer }) })
      g = await g.json()
      if (g.air == 2) {
        setsnoti(true)
        setmnoti(g.mes)
        setnoti(true)
      } else {
        setsnoti(false)
        setmnoti(g.mes)
        setnoti(true)
      }
    }
    setIsLoading(false)
  }

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <>
          <div style={{ display: 'flex' }}>
            <div style={{ width: 300, borderRight: 'thin solid var(--border)', padding: 16 }}>
              {/* Giai đoạn tạo công việc */}
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', minHeight: 50 }}>
                  <div style={{ marginTop: 2, width: 12, height: 12, borderRadius: '50%', background: stage == 0 ? 'green' : stage > 0 ? 'var(--main)' : 'gray' }}></div>
                  <div style={{ flex: 1, width: 2, background: stage > 0 ? 'var(--main)' : 'gray', marginBottom: 2 }}></div>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <p className='text_4'>Đăng tải công việc</p>
                  <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Thời gian:</strong> {convertTime(jobData.createdAt)}</p>
                  <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Người thực hiện: </strong>
                    {getFtoF(jobData.createdBy, datauser, '_id')[0].Name}
                  </p>
                </div>
              </div>
              {/* Giai chờ quản lý duyệt */}
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', minHeight: 50 }}>
                  <div style={{ marginTop: 2, width: 12, height: 12, borderRadius: '50%', background: stage == 1 ? 'green' : stage > 1 ? 'var(--main)' : 'gray' }}></div>
                  <div style={{ flex: 1, width: 2, background: stage > 1 ? 'var(--main)' : 'gray', marginBottom: 2 }}></div>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <p className='text_4'>Duyệt đăng tải</p>
                  {stage > 1 ?
                    <>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Thời gian: </strong>
                        {jobData.checkdone.length ? convertTime(jobData.checkdone.filter(t => t.status == 0)[0].at) : convertTime(jobData.createdAt)}</p>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Người thực hiện: </strong>
                        {jobData.checkdone.length ? getFtoF(jobData.checkdone.filter(t => t.status == 0)[0].doer, datauser, '_id')[0].Name :
                        getFtoF(jobData.createdBy, datauser, '_id')[0].Name}
                      </p>
                    </>
                    : <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}>Đang chờ ...</p>}
                </div>
              </div>
              {/* Giai chờ người thực hiện */}
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', minHeight: 50 }}>
                  <div style={{ marginTop: 2, width: 12, height: 12, borderRadius: '50%', background: stage == 2 ? 'green' : stage > 2 ? 'var(--main)' : 'gray' }}></div>
                  <div style={{ flex: 1, width: 2, background: stage > 2 ? 'var(--main)' : 'gray', marginBottom: 2 }}></div>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <p className='text_4'>Duyệt thực hiện</p>
                  {stage > 2 ?
                    <>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Thời gian: </strong>
                        {convertTime(jobData.checkdone.filter(t => t.doer == jobData.doer && t.status == 1)[0].at)}</p>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Người thực hiện: </strong>
                        {getFtoF(jobData.checkdone.filter(t => t.doer == jobData.doer && t.status == 1)[0].doer, datauser, '_id')[0].Name}
                      </p>
                    </>
                    : <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}>Đang chờ ...</p>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', minHeight: 50 }}>
                  <div style={{ marginTop: 2, width: 12, height: 12, borderRadius: '50%', background: stage == 3 ? 'green' : stage > 3 ? 'var(--main)' : 'gray' }}></div>
                  <div style={{ flex: 1, width: 2, background: stage > 3 ? 'var(--main)' : 'gray', marginBottom: 2 }}></div>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <p className='text_4'>Bắt đầu thực hiện</p>
                  {stage > 3 ?
                    <>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Thời gian: </strong>
                        {convertTime(jobData.checkdone.filter(t => t.doer == jobData.doer && t.status == 3)[0].at)}</p>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Người thực hiện: </strong>
                        {getFtoF(jobData.checkdone.filter(t => t.doer == jobData.doer && t.status == 3)[0].doer, datauser, '_id')[0].Name}
                      </p>
                    </>
                    : <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}>Đang chờ ...</p>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', minHeight: 50 }}>
                  <div style={{ marginTop: 2, width: 12, height: 12, borderRadius: '50%', background: stage >= 4 ? 'green' : 'gray' }}></div>
                </div>
                <div>
                  {stage > 4 ? <p className='text_4'>Đã hoàn thành</p> : <p className='text_4'>Chờ duyệt công việc</p>}
                  {stage > 4 ?
                    <>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Thời gian: </strong>
                        {convertTime(jobData.checkdone.filter(t => t.doer == jobData.doer && t.status == 4)[0].at)}</p>
                      <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}><strong>Người thực hiện: </strong>
                        {getFtoF(jobData.checkdone.filter(t => t.doer == jobData.doer && t.status == 4)[0].doer, datauser, '_id')[0].Name}
                      </p>
                    </> :
                    <p className='text_5' style={{ margin: '3px 0', fontWeight: 400 }}>Đang chờ ...</p>
                  }

                </div>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ padding: 12, display: 'flex', gap: 16, alignItems: 'center', paddingBottom: 0 }}>
                <div>
                  <Image alt="Company Logo" src={avt ? avt : 'https://lh3.googleusercontent.com/d/1Y-Dl9lHv4b4XjMZ5gW2DoRsC01UnAMn_'}
                    width={42} height={42} style={{ borderRadius: 3, border: 'thin solid var(--border)' }} />
                </div>
                <Box>
                  <p className='text_4'>
                    {jobData.name} <span className='text_4' style={{ color: new Date(jobData.deadline) <= new Date() ? 'red' : 'green' }}>( {statusmore} )</span>
                  </p>
                  <p className="text_4_m" style={{ margin: '3px 0' }}>
                    <strong>Người đăng tuyển:</strong> {getFtoF(jobData.createdBy, datauser, '_id')[0].Name}
                  </p>
                </Box>
              </div>

              <div style={{ padding: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', borderTop: 'thin solid var(--border)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <ContactsRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                    <p className="text_4_m" style={{ margin: '8px 0' }}><strong>Liên hệ: </strong> {jobData.contact || 'Không có thông tin'}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <EventNoteRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                    <p className="text_4_m" style={{ margin: '8px 0' }}><strong>Ngày hết hạn: </strong>{formatDateToDDMMYYYY(jobData.deadline) || 'Không có thông tin'}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <SourceRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                    <p className="text_4" style={{ margin: '8px 0' }}>Mô tả công việc:</p>
                  </div>
                  <div style={{
                    color: '#777777', fontSize: 14, padding: '0 8px', marginBottom: 4, whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word', width: '100%', lineHeight: 1.5
                  }}>
                    {jobData.description || 'Không có thông tin'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <WorkRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                    <p className="text_4" style={{ margin: '3px 0' }}>Yêu cầu:</p>
                  </div>
                  <div style={{
                    color: '#777777', fontSize: 14, padding: '0 8px', marginBottom: 4, whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word', width: '100%', lineHeight: 1.5
                  }}>
                    {jobData.request || 'Không có thông tin'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <PaidRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                    <p className="text_4" style={{ margin: '3px 0' }}>Quyền lợi:</p>
                  </div>
                  <div style={{
                    color: '#777777', fontSize: 14, padding: '0 8px', marginBottom: 4, whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word', width: '100%', lineHeight: 1.5
                  }}>
                    Cộng {jobData.point} điểm đánh giá công việc<br />
                    {jobData.interest || 'Không có thông tin'}
                  </div>
                </div>


                {jobData.link &&
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <FolderRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                      <p className="text_4_m" style={{ margin: '3px 0' }}><strong>Link thư mục: </strong> {jobData.link}</p>
                    </div>
                  </div>}
              </div>

              {jobData.status &&
                <div style={{ padding: 12 }}>
                  <div style={{ borderTop: 'thin solid var(--border)', paddingTop: 12, display: 'flex', gap: 12 }}>
                    {!jobData.checkdone.some(t => t.status == 4) && me.id == jobData.createdBy && <>{jobData.doer && jobData.done ?
                      <Button variant="contained" color="primary" onClick={() => {
                        if (jobData.sub) {
                          setpoint(true)
                        } else {
                          taskmore_checkdone
                        }
                      }} size='small'>
                        Duyệt hoàn thành
                      </Button> : null
                    }</>
                    }
                    {me.id == jobData.doer && <> {!jobData.done ?
                      <Button variant="contained" color="primary" onClick={taskmore_done} size='small'>
                        Hoàn thành
                      </Button> : jobData.checkdone.some(t => t.status == 4) ?
                        <p style={{ padding: '12px 16px', background: '#00c554', color: 'white', borderRadius: 3, cursor: 'auto' }} className='text_4'>Đã hoàn thành</p> :
                        <p style={{ padding: '12px 16px', background: '#dddddd', borderRadius: 3, cursor: 'auto' }} className='text_4'>Đang chờ duyệt...</p>}</>}
                    {!jobData.doer && me.id != jobData.createdBy && !jobData.checkdone.some(t => t.status == 1 && t.doer == me.id) &&
                      <Button variant="contained" color="primary" onClick={taskmore_claim} size='small'>
                        Xin thực hiện
                      </Button>}
                    {page_me ? <>
                      {!jobData.doer && <>{me && jobData.checkdone.some(t => t.status == 1) ?
                        <Button variant="contained" color="primary" onClick={() => setopencliem(true)} size='small'>
                          Duyệt thực hiện ({jobData.checkdone.filter(t => t.status == 1).length})
                        </Button> : null}</>}
                    </> : null}
                  </div>
                </div>
              }
            </div>
          </div>
        </>

        {/* Duyệt người thực hiện */}
      </Dialog >
      <Dialog open={opencliem} onClose={() => setopencliem(false)} fullWidth maxWidth="sm">
        <div style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
          <p className='text_3_m' style={{ padding: 16, borderBottom: 'thin solid var(--border)' }}>Danh sách người xin thực hiện</p>
          <div style={{ flex: 1, background: 'var(--background)', overflow: 'hidden', overflowY: 'auto' }} className='Wrap_Scroll'>
            {jobData.checkdone?.filter(t => t.status == 1).length ? <>{
              jobData.checkdone?.filter(t => t.status == 1).map((t, index) => (
                <div style={{ display: 'flex', gap: 16, padding: 12, borderBottom: 'thin solid var(--border)', alignItems: 'center' }} key={index}>
                  <div style={{ height: 40, width: 40, borderRadius: 50, overflow: 'hidden', border: 'thin solid var(--border)' }}>
                    <Image width={39} height={39} style={{ objectFit: 'cover', objectPosition: 'center' }} alt='avt' src={getFtoF(t.doer, datauser, '_id')[0].Avt ? getFtoF(t.doer, datauser, '_id')[0].Avt : 'https://lh3.googleusercontent.com/d/1Y-Dl9lHv4b4XjMZ5gW2DoRsC01UnAMn_'} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p className='text_4' style={{ marginBottom: 3 }}>{getFtoF(t.doer, datauser, '_id')[0].Name}</p>
                    <p className='text_5' style={{ fontWeight: 500 }}>Thời gian xin: {convertTime(t.at)}</p>
                  </div>
                  <div style={{ alignContent: 'center' }}>
                    <p className='text_5' onClick={() => check2(t)} style={{
                      background: 'var(--main)', borderRadius: 4, color: 'white', padding: '8px 12px', fontWeight: 500, cursor: 'pointer'
                    }}>Duyệt</p>
                  </div>
                </div>
              ))
            }</> : null}
          </div>
        </div>
      </Dialog>
      <Noti open={noti} onClose={() => {
        setnoti(false)
        window.location.reload()
      }} status={status} mes={mes} />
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
              onClick={taskmore_checkdone} >Tiếp tục</p>
          </div>
        </div>
      </Dialog>
    </>
  );
}
