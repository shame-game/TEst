'use client';
import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Unstable_Grid2';

// Import icon (chỉ import icon bạn cần)
import NotificationsIcon from '@mui/icons-material/Notifications';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import AccessTimeFilledRoundedIcon from '@mui/icons-material/AccessTimeFilledRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';

// Các hàm/func tuỳ chỉnh của bạn
import { getFtoF, formatDateToDDMMYYYY } from '@/function';

// Component tạo mới công việc (nếu bạn dùng)
import Taskmore_Create from './create';
import { Re_Task_Read_More } from '@/data/getdata';


export default function Main({ data, type, user }) {

  const [filteredData, setFilteredData] = useState(data);
  const [activeFilter, setActiveFilter] = useState('all');

  // State quản lý Dialog duyệt
  const [openDialog, setOpenDialog] = useState(false);

  // State quản lý Dialog chi tiết công việc
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  // Lọc ra các công việc có status = 0 (chờ duyệt)
  const pendingJobs = data.filter(item => item.status === 0);

  // Kêu gọi API duyệt (ví dụ)
  const handleApprove = job => {
    alert(`Duyệt công việc: ${job.name}`);
  };

  // Khi người dùng chọn một loại filter
  const handleFilter = filterType => {
    setActiveFilter(filterType);
  };

  // Mở dialog duyệt
  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => setOpenDialog(false);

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
    <Card sx={{ height: '100%', boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px' }}>
      <Grid container spacing={2} sx={{ m: 0, height: '100%' }}>
        {/* Sidebar */}
        <Grid xs={2} sx={{ position: 'relative', borderRight: 'thin solid var(--border)' }}>
          <div style={{ height: 54.4, margin: 8, marginBottom: 0 }} className="flex_center">
            <p className="text_1">Việc làm thêm</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: 8 }}>
            <div
              style={{
                width: '100%',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                background: activeFilter === 'all' ? 'var(--main)' : 'transparent',
                borderRadius: '3px',
                color: activeFilter === 'all' ? 'white' : 'var(--text)',
                gap: 16,
                cursor: 'pointer'
              }}
              onClick={() => handleFilter('all')}
            >
              Tất cả
            </div>
            {type.map((t, index) => (
              <div
                key={index}
                style={{
                  width: '100%',
                  padding: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  background: activeFilter === t.name ? 'var(--main)' : 'transparent',
                  borderRadius: '3px',
                  color: activeFilter === t.name ? 'white' : 'var(--text)',
                  gap: 16,
                  cursor: 'pointer'
                }}
                onClick={() => handleFilter(t.name)}
              >
                {t.name}
              </div>
            ))}
            <div
              style={{
                width: '100%',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                background: activeFilter === 'ove' ? 'var(--main)' : 'transparent',
                borderRadius: '3px',
                color: activeFilter === 'ove' ? 'white' : 'var(--text)',
                gap: 16,
                cursor: 'pointer'
              }}
              onClick={() => handleFilter('ove')}
            >
              Khác
            </div>
          </div>
        </Grid>

        {/* Cột chính */}
        <Grid
          xs={10}
          sx={{
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Thanh trên cùng */}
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
              {/* Nút mở dialog "Duyệt" */}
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
                onClick={handleOpenDialog}
              >
                <NotificationsIcon sx={{ color: 'var(--main)', fontSize: 18 }} />
                Duyệt ({pendingJobs.length})
              </div>

              {/* Nút tạo mới */}
              <Taskmore_Create type={type} user={user} />
            </div>
          </Card>

          {/* Dialog hiển thị các công việc chờ duyệt */}
          <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
            <DialogTitle>Các công việc chờ duyệt</DialogTitle>
            <DialogContent dividers className="Wrap_Scroll">
              {pendingJobs.length === 0 ? (
                <p>Không có công việc nào chờ duyệt.</p>
              ) : (
                pendingJobs.map((job, idx) => {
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
              <Button onClick={handleCloseDialog}>Đóng</Button>
            </DialogActions>
          </Dialog>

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
                    <CardContent>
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
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          </div>
        </Grid>
      </Grid>

      {/* Dialog chi tiết công việc */}
      <Dialog open={openDetailDialog} onClose={handleCloseDetailDialog} fullWidth maxWidth="md">
        {selectedJob && (
          <>
            <div style={{ width: '100%', height: 20, background: 'var(--main)' }}></div>
            <CardContent sx={{ p: 2 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar alt="Company Logo" src={selectedJob.logo} sx={{ width: 56, height: 56 }} />
                <Box>
                  {/* Sử dụng thẻ p thay vì Typography (hoặc kết hợp tuỳ bạn) */}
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
    </Card>
  );
}
