'use client'
import { useState, useEffect } from "react";
import {
  Card,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CardContent
} from "@mui/material";
import NotificationsIcon from '@mui/icons-material/Notifications';
import Grid from '@mui/material/Unstable_Grid2';
import Box from "@mui/material/Box";
import Link from "next/link";
import Image from "next/image";
import Taskmore_Create from "./create";
import { getFtoF, formatDateToDDMMYYYY } from "@/function";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
export default function Main({ data, type, user }) {
  const [filteredData, setFilteredData] = useState(data);
  const [activeFilter, setActiveFilter] = useState("all");

  // State quản lý Dialog
  const [openDialog, setOpenDialog] = useState(false);

  // Mở dialog
  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  // Đóng dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  // Hàm duyệt công việc (ví dụ call API)
  const handleApprove = (job) => {
    // Ví dụ call API:
    // fetch("/api/approve-job", {
    //   method: "POST",
    //   body: JSON.stringify({ jobId: job._id }),
    //   headers: { "Content-Type": "application/json" },
    // })
    // .then((res) => res.json())
    // .then((data) => {
    //   console.log("Duyệt thành công", data);
    //   // Cập nhật lại data, hoặc gọi API lấy data mới
    // })
    // .catch((error) => console.error(error));

    alert(`Duyệt công việc: ${job.name}`);
  };

  // Khi người dùng chọn một loại filter, chỉ cập nhật activeFilter
  const handleFilter = (filterType) => {
    setActiveFilter(filterType);
  };

  // useEffect lắng nghe khi data (props mới) hoặc activeFilter thay đổi
  useEffect(() => {
    if (activeFilter === "all") {
      setFilteredData(data);
    } else {
      setFilteredData(data.filter(item => item.type === activeFilter));
    }
  }, [data, activeFilter]);

  // Lọc ra các công việc có status = 0 để hiển thị trong Dialog
  const pendingJobs = data.filter(item => item.status == 0);

  return (
    <Card sx={{ height: '100%', boxShadow: ' rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;' }}>
      <Grid container spacing={2} sx={{ m: 0, height: '100%' }}>
        <Grid xs={2} sx={{ position: 'relative', borderRight: 'thin solid var(--border)' }}>
          <div style={{ height: 54.4, margin: 8, marginBottom: 0 }} className="flex_center">
            <p className="text_1">Việc làm thêm</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: 8 }}>
            <div
              style={{
                width: '100% ',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                background: activeFilter === "all" ? 'var(--main)' : 'transparent',
                border: 'none',
                borderRadius: '3px',
                color: activeFilter === "all" ? 'white' : 'var(--text)',
                gap: 16,
                cursor: 'pointer'
              }}
              onClick={() => handleFilter("all")}
            >
              Tất cả
            </div>
            {type.map((t, index) => {
              return (
                <div
                  key={index}
                  style={{
                    width: '100% ',
                    padding: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    background: activeFilter === t.name ? 'var(--main)' : 'transparent',
                    border: 'none',
                    borderRadius: '3px',
                    color: activeFilter === t.name ? 'white' : 'var(--text)',
                    gap: 16,
                    cursor: 'pointer'
                  }}
                  onClick={() => handleFilter(t.name)}
                >
                  {t.name}
                </div>
              );
            })}
            <div
              style={{
                width: '100% ',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                background: activeFilter === "ove" ? 'var(--main)' : 'transparent',
                border: 'none',
                borderRadius: '3px',
                color: activeFilter === "ove" ? 'white' : 'var(--text)',
                gap: 16,
                cursor: 'pointer'
              }}
              onClick={() => handleFilter("ove")}
            >
              Khác
            </div>
          </div>
        </Grid>

        <Grid
          xs={10}
          sx={{
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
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
                outline: 'none',
                transition: 'border-color 0.3s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#007bff';
                e.target.style.boxShadow = '0 0 5px rgba(0, 123, 255, 0.5)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#ccc';
                e.target.style.boxShadow = 'none';
              }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              {/* 
                Nút mở dialog "Duyệt (0)" 
                (con số 0 là ví dụ, bạn có thể thay bằng pendingJobs.length nếu muốn) 
              */}
              <div
                className='flex_center'
                style={{
                  height: 39,
                  background: 'white',
                  p: 0,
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

              {/* Button tạo mới */}
              <Taskmore_Create type={type} user={user} />
            </div>
          </Card>

          {/* Dialog hiển thị các công việc chờ duyệt (status = 0) */}
          <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
            <DialogTitle>Các công việc chờ duyệt</DialogTitle>
            <DialogContent dividers className="Wrap_Scroll">
              {pendingJobs.length === 0 ? (
                <p>Không có công việc nào chờ duyệt.</p>
              ) : (
                pendingJobs.map((job, idx) => {
                  // Lấy thông tin loại công việc
                  const typeObj = type.find(t => t._id === job.type) || {};
                  const typeName = typeObj.name || "N/A";

                  return (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: 16, boxShadow: 'rgba(0, 0, 0, 0.16) 0px 1px 4px', marginBottom: 16 }} key={idx}>
                      <div>
                        <p className="text_3">
                          {job.name}
                        </p>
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
                          style={{ alignItems: 'center', display: 'flex', gap: 6, height: 'max-content', fontSize: '14px', padding: 8, background: 'var(--main)', color: 'white', borderRadius: 3, cursor: 'pointer' }}
                        >
                          <InfoIcon sx={{ fontSize: 18 }} />Chi tiết
                        </div>
                        <div
                          onClick={() => handleApprove(job)}
                          style={{ alignItems: 'center', display: 'flex', gap: 6, height: 'max-content', fontSize: '14px', padding: 8, background: 'var(--main)', color: 'white', borderRadius: 3, cursor: 'pointer' }}
                        >
                          <CheckCircleIcon sx={{ fontSize: 18 }} /> Duyệt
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
                // Tìm type cho từng công việc
                let typex = getFtoF(tool.type, type, '_id');

                return (
                  <Card
                    key={index}
                    sx={{
                      maxWidth: 280,
                      cursor: 'pointer',
                      ':hover': {
                        boxShadow: `rgba(60, 64, 67, 0.3) 0px 1px 2px 0px,
                                    rgba(60, 64, 67, 0.15) 0px 1px 3px 1px;`
                      }
                    }}
                  >
                    {tool.link && (
                      <Link href={tool.link} target="_blank" rel="noopener noreferrer">
                        <div
                          style={{
                            width: '100%',
                            height: 'auto',
                            aspectRatio: '16/9',
                            position: 'relative',
                            zIndex: 0
                          }}
                        >
                          <Image
                            fill
                            style={{ objectFit: 'cover' }}
                            src={tool.banner}
                            alt={tool.name}
                            sizes="(max-width: 768px) 100vw,
                                   (max-width: 1200px) 50vw,
                                    33vw"
                          />
                        </div>
                      </Link>
                    )}
                    <CardContent>
                      <p className="text_3" >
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
    </Card>
  );
}
