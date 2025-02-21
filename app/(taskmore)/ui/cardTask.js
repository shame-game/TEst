import React, { useState } from 'react';
import { Card } from '@mui/material';
import { getFtoF } from '@/function';
import Detail from './detailTask';
import { formatDateToDDMMYYYY } from '@/function';

export default function CardTask({ data = {}, type = [], me, datauser = [], checkdone = [] }) {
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
        <div style={{ padding: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <p
              className="text_5"
              style={{
                margin: '3px 0',
                padding: '4px 8px',
                background: Array.isArray(data?.checkdone)
                  ? data.checkdone.some((t) => t.status === 4)
                    ? 'green'
                    : data.checkdone.some((t) => t.status === 3)
                      ? '#d29a05'
                      : data.checkdone.some((t) => t.status === 2)
                        ? 'var(--main)'
                        : data.checkdone.some((t) => t.status === 1)
                          ? '#d29a05'
                          : 'red'
                  : 'gray',
                borderRadius: 8,
                width: 'max-content',
                color: 'white',
              }}
            >
              {Array.isArray(data?.checkdone)
                ? data.checkdone.some((t) => t.status === 4)
                  ? 'Đã hoàn thành'
                  : data.checkdone.some((t) => t.status === 3)
                    ? 'Chờ duyệt hoàn thành'
                    : data.checkdone.some((t) => t.status === 2)
                      ? 'Đang thực hiện'
                      : data.checkdone.some((t) => t.status === 1)
                        ? 'Chờ duyệt thực hiện'
                        : 'Chưa bắt đầu'
                : 'Trạng thái không xác định'}
            </p>
            <span className="text_3" style={{ lineHeight: 1.7 }}>
              {data?.name?.length > 25 ? `${data?.name.substring(0, 25)}...` : data?.name || 'Không có tên'}
            </span>
          </div>

          <p className="text_4_m" style={{ marginBottom: 3 }}>
            Hạn thực hiện: {data?.deadline ? formatDateToDDMMYYYY(data.deadline) : 'Không xác định'}
          </p>
          <p className="text_4_m" style={{ marginBottom: 3 }}>
            Loại công việc: {type?.[0]?.name || 'Không xác định'}
          </p>

          {me ?
            <>
              {data?.doer ? (
                <p className="text_4_m">
                  Người nhận:{' '}
                  {data?.doer ? getFtoF(data.doer, datauser, '_id')?.[0]?.Name : 'Không có'}
                </p>
              ) : (
                <p className="text_4_m">
                  Xin thực hiện:{' '}
                  {Array.isArray(data?.checkdone)
                    ? `${data.checkdone.filter((t) => t.status === 1).length} người`
                    : '0 người'}
                </p>
              )}
            </>
            : (
              <p className="text_4_m">
                Người đăng:{' '}
                {data?.createdBy
                  ? getFtoF(data.createdBy, datauser, '_id')?.[0]?.Name || 'Không có'
                  : 'Không xác định'}
              </p>
            )}

          <p className="text_4_m" style={{ marginTop: 3 }}>
            Đánh giá công việc: {!data?.status ? 'Chưa duyệt' : `${data?.point} Điểm`}
          </p>
        </div>
      </Card>

      {/* Truyền dữ liệu vào Detail và quản lý trạng thái hiển thị */}
      <Detail open={openDialog} onClose={handleCloseDialog} jobData={selectedData} datauser={datauser} checkdone={checkdone} me={me} />
    </>
  );
}
