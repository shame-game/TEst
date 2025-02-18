'use client'

import { useState } from 'react';
import { Dialog, Box, Stack, Button } from '@mui/material';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';
import SourceRoundedIcon from '@mui/icons-material/SourceRounded';
import Image from 'next/image';
import { convertTime, formatDateToDDMMYYYY, getFtoF } from '@/function';
import fetchApi from '@/utils/fetchApi';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import AppsRoundedIcon from '@mui/icons-material/AppsRounded';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';

export default function Detail({ open, onClose, jobData, datauser, me }) {

  const [isLoading, setIsLoading] = useState(false)
  const [opencliem, setopencliem] = useState(false)
  if (!jobData) return null;
  const page_me = me.id == jobData.createdBy
  let avt = getFtoF(jobData.createdBy, datauser, '_id')[0].Avt
  let statusmore = new Date(jobData.deadline) <= new Date() ? 'Đã hết hạn' : 'Còn hiệu lực'

  const taskmore_claim = async () => {
    setIsLoading(true)
    let g = await fetchApi('/taskmore_claim', { method: 'POST', body: JSON.stringify({ id: jobData._id }) })
    window.location.reload()
    setIsLoading(false)
  }

  const check2 = async (t) => {
    setIsLoading(true)
    let g = await fetchApi('/taskmore_claim2', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: t.doer }) })
    window.location.reload()
    setIsLoading(false)
  }

  const taskmore_done = async () => {
    setIsLoading(true)
    let g = await fetchApi('/taskmore_done', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: jobData.doer }) })
    window.location.reload()
    setIsLoading(false)
  }

  const taskmore_checkdone = async () => {
    if (!jobData.sub) {
      setIsLoading(true)
      await fetchApi('/taskmore_checkdone', { method: 'POST', body: JSON.stringify({ id: jobData._id, doer: jobData.doer }) })
      window.location.reload()
      setIsLoading(false)
    } else {
      setIsLoading(true)

      setIsLoading(false)
    }

  }
  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <>
          <div>
            <div style={{ padding: 12, display: 'flex', gap: 16, alignItems: 'center' }}>
              <div>
                <Image alt="Company Logo" src={avt ? avt : 'https://lh3.googleusercontent.com/d/1Y-Dl9lHv4b4XjMZ5gW2DoRsC01UnAMn_'}
                  width={52} height={52} style={{ borderRadius: 3, border: 'thin solid var(--border)' }} />
              </div>
              <Box>
                <p className='text_3'>
                  {jobData.name} <span className='text_4' style={{ color: new Date(jobData.deadline) <= new Date() ? 'red' : 'green' }}>( {statusmore} )</span>
                </p>
                <p className="text_4_m" style={{ margin: '3px 0' }}>
                  <strong>Người đăng tuyển:</strong> {getFtoF(jobData.createdBy, datauser, '_id')[0].Name} &nbsp;|&nbsp;
                  <strong>Liên hệ:</strong> {jobData.contact}&nbsp;|&nbsp;
                  <strong>Hết hạn ngày:</strong> {formatDateToDDMMYYYY(jobData.deadline)}
                </p>
              </Box>
            </div>

            <div style={{ padding: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', borderTop: 'thin solid var(--border)', paddingTop: 12 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <SourceRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4" style={{ margin: '3px 0' }}>Mô tả công việc:</p>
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
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <AppsRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4_m" style={{ margin: '3px 0' }}><strong>Giai đoạn công việc: </strong>{
                    jobData.checkdone.some(t => t.status == 4) ? 'Đã hoàn thành' :
                      jobData.checkdone.some(t => t.status == 3) ? 'Chờ duyệt hoàn thành' :
                        jobData.checkdone.some(t => t.status == 2) ? 'Đang thực hiện' :
                          jobData.checkdone.some(t => t.status == 1) ? 'Chờ duyệt thực hiện' :
                            'Chưa bắt đầu'
                  }</p>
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
                  {me.id == jobData.doer && <> {!jobData.done ?
                    <Button variant="contained" color="primary" onClick={taskmore_done} size='small'>
                      Hoàn thành
                    </Button> : jobData.checkdone.some(t => t.status == 4) ?
                      <p style={{ padding: '12px 16px', background: '#00c554', color: 'white', borderRadius: 3, cursor: 'auto' }} className='text_4'>Đã hoàn thành</p> :
                      <p style={{ padding: '12px 16px', background: '#dddddd', borderRadius: 3, cursor: 'auto' }} className='text_4'>Đang chờ duyệt...</p>}</>}
                  {!jobData.doer && me.id != jobData.createdBy && !jobData.checkdone.some(t => t.status == 1 && t.doer == me.id) &&
                    <Button variant="contained" color="primary" onClick={taskmore_claim}>
                      Xin thực hiện
                    </Button>}
                  {page_me ? <>
                    {!jobData.checkdone.some(t => t.status == 4) && <>{jobData.doer && jobData.done ?
                      <Button variant="contained" color="primary" onClick={taskmore_checkdone} size='small'>
                        Duyệt hoàn thành
                      </Button> : jobData.doer && !jobData.done ?
                        <p style={{ padding: '10px 16px', background: '#dddddd', borderRadius: 3, cursor: 'auto' }} className='text_4'>Đang thực hiện...</p>
                        : <p style={{ padding: '10px 16px', background: '#dddddd', borderRadius: 3, cursor: 'auto' }} className='text_4'>Chờ người nhận...</p>
                    }</>}
                    {!jobData.doer && <>{me && jobData.checkdone.some(t => t.status == 1) ?
                      <Button variant="contained" color="primary" onClick={() => setopencliem(true)}>
                        Duyệt thực hiện ({jobData.checkdone.filter(t => t.status == 1).length})
                      </Button> : null}</>}
                  </> : null}
                  <Button variant="outlined" onClick={onClose} size='small'>
                    Đóng
                  </Button>
                </div>
              </div>
            }
          </div>
        </>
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
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
