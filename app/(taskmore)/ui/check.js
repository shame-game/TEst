import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function Check({ open, onClose, data, type = [] }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <p style={{ padding: 16 }} className='text_3'>Các công việc chờ duyệt</p>
      <DialogContent dividers className="Wrap_Scroll" sx={{ background: 'var(--background)', height: 300, maxHeight: 500 }}>
        {data.length === 0 ? (
          <div className='flex_center' style={{ height: '100%' }}>
            <p className='text_3_m'>Không có công việc nào chờ duyệt.</p>
          </div>
        ) : (
          data.map((job, idx) => {
            const typeObj = type.find(t => t._id === job.type) || {};
            const typeName = typeObj.name || 'N/A';

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: 16,
                  boxShadow: 'rgba(0, 0, 0, 0.16) 0px 1px 4px',
                  marginBottom: 16
                }}
              >
                <div>
                  <p className="text_3">{job.name}</p>
                  <p className="text_4_m" style={{ marginBottom: 8 }}>
                    {job.description}
                  </p>
                  <p className="text_4_m" style={{ marginBottom: 3 }}>
                    Hạn thực hiện: {job.deadline}
                  </p>
                  <p className="text_4_m" style={{ marginBottom: 3 }}>
                    Loại công việc: {typeName}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div
                    onClick={() => console.log('Xem chi tiết:', job)}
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
                    <InfoIcon sx={{ fontSize: 18 }} />
                    Chi tiết
                  </div>
                  <div
                    onClick={() => handleApprove(job)}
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
  );
}
