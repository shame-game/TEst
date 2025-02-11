'use client';
import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import NotificationsIcon from '@mui/icons-material/Notifications';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import AccessTimeFilledRoundedIcon from '@mui/icons-material/AccessTimeFilledRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';
import { getFtoF, formatDateToDDMMYYYY } from '@/function';
import Taskmore_Create from './create';
import Check from './check';

export default function Main({ data, type, user }) {
  let role = user.user.Role == 'Quản lý 1'
  const [filteredData, setFilteredData] = useState(data);
  console.log(filteredData);
  
  const [activeFilter, setActiveFilter] = useState('all');

  // State quản lý Dialog duyệt
  const [check_dialog, setcheck_dialog] = useState(false);

  // State quản lý Dialog chi tiết công việc
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  // Lọc ra các công việc có status = 0 (chờ duyệt)
  const task_tr = data.filter(item => item.status);

  // Mở dialog xem chi tiết công việc
  const handleOpenDetailDialog = job => {
    setSelectedJob(job);

    setOpenDetailDialog(true);
  };

  // Đóng dialog chi tiết
  const handleCloseDetailDialog = () => {
    setSelectedJob(null);
    setOpenDetailDialog(false);
  };

  // Nhận việc (ví dụ)
  const handleTakeJob = job => {
    alert(`Bạn đã nhận công việc: ${job.name}`);
    // Gọi API hoặc xử lý logic tại đây
  };

  // Khi data hoặc filter thay đổi -> cập nhật filteredData
  useEffect(() => {
    if (activeFilter === 'all') {
      setFilteredData(data);
    } else {
      setFilteredData(data.filter(item => item.type === activeFilter));
    }
  }, [data, activeFilter]);

  return (
    <>
      <Card
        sx={{
          backgroundImage: 'url(https://static.canva.com/web/images/e733916c4616f5baa19098cc2844369b.jpg)',
          display: 'flex',
          borderRadius: '3px',
          p: 1,
          m: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          overflow: 'unset'
        }}
      >
        <input
          type="text"
          placeholder="Nhập thông tin..."
          style={{
            backgroundColor: '#ffffff',
            border: 'none',
            borderRadius: '3px',
            padding: '10px',
            fontSize: '16px',
            width: '450px',
            boxSizing: 'border-box',
            outline: 'none'
          }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          {role &&
            <div
              className="flex_center"
              style={{
                height: 39,
                background: 'white',
                borderRadius: 3,
                cursor: 'pointer',
                color: 'var(--main)',
                padding: '0 16px',
                gap: 8
              }}
              onClick={() => setcheck_dialog(true)}
            >
              <NotificationsIcon sx={{ color: 'var(--main)', fontSize: 18 }} />
              Duyệt ({task_tr.length})
            </div>
          }
          <Taskmore_Create type={type} user={user} />
        </div>
      </Card>

      {/* Dialog hiển thị các công việc chờ duyệt */}
      <Check open={check_dialog} onClose={() => setcheck_dialog(false)} data={task_tr} />

      {/* Danh sách công việc chính */}
      <div style={{ flex: 1, overflow: 'hidden', overflowY: 'auto' }} className="Wrap_Scroll_n">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, pt: 1, m: 1 }}>
          {filteredData.map((tool, index) => {
            const typex = getFtoF(tool.type, type, '_id');
            return (
              <Card
                key={index}
                onClick={() => handleOpenDetailDialog(tool)}
                sx={{
                  maxWidth: 280,
                  cursor: 'pointer',
                  ':hover': {
                    boxShadow: `rgba(60, 64, 67, 0.3) 0px 1px 2px 0px,
                                    rgba(60, 64, 67, 0.15) 0px 1px 3px 1px`
                  }
                }}
              >
                {/* <CardContent>
                  <p className="text_3">
                    {tool.name.length > 25 ? `${tool.name.substring(0, 25)}...` : tool.name}
                  </p>
                  <p className="text_4_m" style={{ marginBottom: 8 }}>
                    {tool.description.length > 60
                      ? `${tool.description.substring(0, 60)}...`
                      : tool.description}
                  </p>
                  <p className="text_4_m" style={{ marginBottom: 3 }}>
                    Hạn thực hiện: {formatDateToDDMMYYYY(tool.deadline)}
                  </p>
                  <p className="text_4_m" style={{ marginBottom: 3 }}>
                    Liên hệ: {tool.contact}
                  </p>
                  <p className="text_4_m" style={{ marginBottom: 3 }}>
                    Điểm thưởng: {tool.interest}
                  </p>
                  <p className="text_4_m">
                    Loại công việc: {typex[0].name}
                  </p>
                </CardContent> */}
              </Card>
            );
          })}
        </Box>
      </div>

      {/* Dialog chi tiết công việc */}
      <Dialog open={openDetailDialog} onClose={handleCloseDetailDialog} fullWidth maxWidth="md">
        {selectedJob && (
          <>
            <div style={{ width: '100%', height: 20, background: 'var(--main)' }}></div>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar alt="Company Logo" src={selectedJob.logo} sx={{ width: 56, height: 56 }} />
                <Box>
                  <p style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0 }}>
                    {selectedJob.name}
                  </p>
                  <p className="text_4_m" style={{ margin: '3px 0' }}>
                    <strong>Người đăng tuyển:</strong>  {selectedJob.checker} &nbsp;|&nbsp;
                    <strong>Hết hạn ngày:</strong>  {formatDateToDDMMYYYY(selectedJob.deadline)}
                  </p>
                </Box>
              </Stack>

              <Stack spacing={1} sx={{ mt: 2 }}>
                {/* Địa chỉ */}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <AccessTimeFilledRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4" style={{ margin: 0 }}> {formatDateToDDMMYYYY(selectedJob.createdAt)} </p>
                </div>

                <p className="text_4_m" style={{ margin: 0 }}>
                  <strong>Lương:</strong> {selectedJob.name}
                </p>

                <p className="text_4_m" style={{ margin: 0 }}>
                  <strong>Kinh nghiệm:</strong> {selectedJob.name}
                </p>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <AccessTimeFilledRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4_m" style={{ margin: '3px 0' }}>
                    <strong>Ngày đăng tuyển:</strong>  {formatDateToDDMMYYYY(selectedJob.createdAt)} &nbsp;|&nbsp;
                    <strong>Hết hạn ngày:</strong>  {formatDateToDDMMYYYY(selectedJob.deadline)}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <WorkRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4_m" style={{ margin: '3px 0' }}>
                    <strong>Yêu cầu:</strong>  {formatDateToDDMMYYYY(selectedJob.createdAt)}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <PaidRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4_m" style={{ margin: '3px 0' }}>
                    <strong>Quyền lợi:</strong>  {formatDateToDDMMYYYY(selectedJob.createdAt)}
                  </p>
                </div>
              </Stack>

              <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                <Button variant="contained" color="primary" onClick={() => handleTakeJob(selectedJob)}>
                  Nộp đơn ngay
                </Button>
                <Button variant="outlined">Lưu</Button>
              </Stack>
            </CardContent>
          </>
        )}
      </Dialog>
    </>
  );
}
