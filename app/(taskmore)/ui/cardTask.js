import React, { useState } from 'react';
import { Card } from '@mui/material';
import { getFtoF } from '@/function';
import Detail from './detailTask';
import { formatDateToDDMMYYYY } from '@/function';

export default function CardTask({ data, type, me, datauser, checkdone }) {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedData, setSelectedData] = useState(null);

  // Hàm mở dialog
  const handleOpenDialog = () => {
    setSelectedData(data);
    setOpenDialog(true);
  };

  // Hàm đóng dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedData(null);
  };

  let status = !data.status ? 'Chưa duyệt' : `${data.point} Điểm`;

  return (
    <>
      <Card
        sx={{
          cursor: 'pointer',
          ':hover': {
            boxShadow: `rgba(60, 64, 67, 0.3) 0px 1px 2px 0px,
                        rgba(60, 64, 67, 0.15) 0px 1px 3px 1px`
          }
        }}
        onClick={handleOpenDialog} // Gọi hàm mở dialog khi click vào card
      >
        <div style={{ padding: 16 }}>
          <p style={{ marginBottom: 12 }}>
            <span
              className="text_5"
              style={{
                fontWeight: 400,
                marginRight: 8,
                padding: '4px 8px',
                background: data.status ? 'green' : 'red',
                borderRadius: 50,
                color: 'white'
              }}
            >
              {status}
            </span>
            <span className="text_3" style={{ lineHeight: 1.7 }}>
              {data.name.length > 25 ? `${data.name.substring(0, 25)}...` : data.name}
            </span>
          </p>
          <p className="text_4_m" style={{ marginBottom: 3 }}>
            Hạn thực hiện: {formatDateToDDMMYYYY(data.deadline)}
          </p>
          <p className="text_4_m" style={{ marginBottom: 3 }}>
            Loại công việc: {type?.[0]?.name || 'Không xác định'}
          </p>

          {me ? <>
            {data.doer ? <p className="text_4_m">Người nhận: {data.doer ? getFtoF(data.doer, datauser, '_id')[0].Name : 'Không có'}</p> :
              <p className="text_4_m"> Xin thực hiện: {data.checkdone.length ? data.checkdone.filter(t => t.status == 1).length + ' người' : 0 + ' người'}</p>}
            <p className="text_4_m" style={{ margin: '3px 0' }}>Giai đoạn công việc: {
              data.checkdone.some(t => t.status == 4) ? 'Đã hoàn thành' :
                data.checkdone.some(t => t.status == 3) ? 'Chờ duyệt hoàn thành' :
                  data.checkdone.some(t => t.status == 2) ? 'Đang thực hiện' :
                    data.checkdone.some(t => t.status == 1) ? 'Chờ duyệt thực hiện' :
                      'Chưa bắt đầu'
            }</p>
          </> : (
            <p className="text_4_m">
              Người đăng:{' '}
              {data.createdBy ? getFtoF(data.createdBy, datauser, '_id')[0].Name : 'Có'}
            </p>
          )}

        </div>
      </Card>

      {/* Truyền dữ liệu vào Detail và quản lý trạng thái hiển thị */}
      <Detail open={openDialog} onClose={handleCloseDialog} jobData={selectedData} datauser={datauser} checkdone={checkdone} me={me} />
    </>
  );
}

