'use client';

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import LockPersonRoundedIcon from '@mui/icons-material/LockPersonRounded';
import { Accordion, AccordionSummary, AccordionDetails, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import Link from "next/link";

import { Pie_Chart } from "@/components/svg";
// import Project_AddMember từ file của bạn
import Project_AddMember from "../components/Project_ID_Create";
// import hàm fetchApi
import fetchApi from "@/utils/API_suport/fetchData";

// Ví dụ hàm formatDate đơn giản
function formatDateToDDMMYYYY(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const d = date.getDate().toString().padStart(2, "0");
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export default function Main({ data, members, leader, user }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  // Lưu kết quả công việc của từng user vào cache
  const [tasksCache, setTasksCache] = useState({});
  // Mảng task đang được chọn để hiển thị
  const [selectedTasks, setSelectedTasks] = useState([]);

  // Mở/đóng dialog
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  // Dùng để lưu userId đang xem báo cáo
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Chuẩn bị danh sách tất cả thành viên
  const allUsers = useMemo(() => {
    return [
      ...leader.map(item => ({ ...item, DisplayRole: "Quản lý" })),
      ...members.map(item => ({ ...item, DisplayRole: "Thành viên" }))
    ];
  }, [members, leader]);

  // Lọc theo searchTerm và roleFilter
  const filteredUsers = useMemo(() => {
    return allUsers.filter(userItem => {
      const matchSearch = userItem.Name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchFilter = roleFilter ? userItem.DisplayRole === roleFilter : true;
      return matchSearch && matchFilter;
    });
  }, [allUsers, searchTerm, roleFilter]);

  // Xử lý mở Dialog báo cáo
  const handleOpenReport = useCallback(async (userId) => {
    setSelectedUserId(userId);
    setReportDialogOpen(true);

    // Kiểm tra cache: nếu chưa có thì gọi API, có rồi thì dùng cache
    if (!tasksCache[userId]) {
      try {
        const response = await fetchApi('/task_user', {
          method: 'POST',
          body: { project: data._id, userId },
        });
        setTasksCache((prev) => ({ ...prev, [userId]: response || [] }));
        setSelectedTasks(response || []);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu công việc:", err);
      }
    } else {
      setSelectedTasks(tasksCache[userId]);
    }
  }, [data._id, tasksCache]);

  // Đóng dialog
  const handleCloseReport = () => {
    setReportDialogOpen(false);
  };

  return (
    <div style={{ fontFamily: 'sans-serif', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* HEADER */}
      <div style={{ background: 'white' }}>
        <p className='text_2' style={{ borderBottom: '1px solid #ccc', paddingBottom: 8, fontWeight: 'bold' }}>
          Thành viên trong dự án
        </p>
        <div style={{ display: 'flex', gap: 8, margin: '16px 0', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Tìm kiếm thành viên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '75%',
              padding: '10.5px',
              borderRadius: 4,
              border: '1px solid #ccc',
              outline: 'none'
            }}
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{
              padding: '10px',
              borderRadius: 4,
              border: '1px solid #ccc',
              minWidth: 150,
              outline: 'none'
            }}
          >
            <option value="">Tất cả</option>
            <option value="Quản lý">Quản lý</option>
            <option value="Thành viên">Thành viên</option>
          </select>
          {/* Nút thêm thành viên */}
          <Project_AddMember project={data._id} users={user} members={allUsers} />
        </div>
      </div>

      {/* DANH SÁCH THÀNH VIÊN */}
      <div
        style={{
          listStyle: 'none',
          overflowY: 'auto',
          background: 'white',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
          padding: 3,
        }}
        className="Wrap_Scroll"
      >
        {filteredUsers.length > 0 ? (
          filteredUsers.map((userItem, index) => (
            <div
              key={index}
              style={{
                border: '1px solid #ddd',
                borderRadius: 3,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: 145,
                background: '#f9f9f9',
              }}
            >
              <div style={{ display: 'flex', gap: 8, padding: 16, alignItems: 'center' }}>
                <img
                  src={userItem.avatar || 'https://via.placeholder.com/100'}
                  alt="Avatar"
                  style={{ width: 50, height: 50, borderRadius: '50%' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 3 }}>
                  <h3 className="text_3" style={{ fontSize: 16, color: '#333', textAlign: 'start' }}>
                    {userItem.Name}
                  </h3>
                  <p className="text_4_m" style={{ color: '#777' }}>
                    Vai trò: {userItem.DisplayRole}
                  </p>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 6,
                  background: '#fff',
                  padding: '5px 16px',
                  borderTop: '1px solid #ddd',
                }}
              >
                <Tooltip title="Thông tin">
                  <IconButton size="small" onClick={() => console.log("Xem thông tin")}>
                    <InfoRoundedIcon style={{ fontSize: 22 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Chỉnh sửa">
                  <IconButton size="small" onClick={() => console.log("Chỉnh sửa")}>
                    <LockPersonRoundedIcon style={{ fontSize: 22 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Báo cáo">
                  <IconButton size="small" onClick={() => handleOpenReport(userItem._id)}>
                    <Pie_Chart w={20} h={20} c="#0000008a" />
                  </IconButton>
                </Tooltip>
              </div>
            </div>
          ))
        ) : (
          <p
            style={{
              color: '#555',
              fontStyle: 'italic',
              gridColumn: 'span 4',
              textAlign: 'center'
            }}
          >
            Không tìm thấy thành viên nào.
          </p>
        )}
      </div>

      {/* DIALOG BÁO CÁO */}
      <Dialog
        open={reportDialogOpen}
        onClose={handleCloseReport}
        maxWidth="lg"
        fullWidth
      >
        <div
          className="Title_Popup"
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid #ddd',
            display: 'flex',
            justifyContent: 'space-between'
          }}
        >
          Báo cáo công việc
          <div style={{ display: "flex", gap: "16px" }}>
            <Button size="small" variant="outlined" onClick={() => alert("Theo ngày")}>
              Theo ngày
            </Button>
            <Button size="small" variant="outlined" onClick={() => alert("Theo tuần")}>
              Theo tuần
            </Button>
            <Button size="small" variant="outlined" onClick={() => alert("Theo tháng")}>
              Theo tháng
            </Button>
            <Button size="small" variant="contained" onClick={() => alert("Xuất báo cáo PDF!")}>
              Xuất PDF
            </Button>
          </div>
        </div>

        {/* Nơi hiển thị danh sách công việc */}
        <DialogContent
          className="Wrap_Scroll_n"
          style={{ background: 'var(--background)' }}
        >
          {(!selectedTasks || selectedTasks.length === 0) ? (
            <p>Không có công việc nào</p>
          ) : (
            selectedTasks.map((taskItem, idx) => (
              <Accordion key={taskItem._id || idx} sx={{ marginBottom: 1 }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls={`panel-content-${idx}`}
                  id={`panel-header-${idx}`}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: '12px' }}>
                    {/* Tên công việc chính (task) */}
                    <p className="text_3" >
                      {taskItem.name?.length > 80 ? `${taskItem.name.substring(0, 80)}...` : taskItem.name}
                    </p>
                    <span
                      style={{
                        backgroundColor: taskItem.checkerDone ? "#28a745" : "red",
                        color: "#fff",
                        borderRadius: "16px",
                        padding: '3px 8px',
                        paddingLeft: 3,
                        paddingRight: 8,
                        fontSize: "12px",
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3
                      }}
                    >
                      {taskItem.checkerDone
                        ? <>
                          <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
                          Đã duyệt
                        </>
                        : <>
                          <CancelRoundedIcon sx={{ fontSize: 19, color: 'white' }} />
                          Chưa duyệt
                        </>
                      }
                    </span>
                  </div>
                </AccordionSummary>

                {/* Chi tiết Accordion */}
                <AccordionDetails>
                  <Link href={`https://drive.google.com/drive/folders/${data.linkDrive}`} target='_blank' sx={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                        padding: 12,
                        border: 'thin solid var(--background_1)',
                        borderRadius: 3,
                        background: 'white',
                        width: 'calc(100% - 24px)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: 0.5 }}>
                        <img
                          src='https://assets.minimals.cc/public/assets/icons/apps/ic-app-drive.svg'
                          alt='drive-icon'
                          loading="lazy"
                        /> <div>Tài nguyên</div>
                      </div>
                    </div>
                  </Link>
                  <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px" }}>
                    {taskItem.subTask && taskItem.subTask.length > 0 ? (
                      taskItem.subTask.map((subTask, sIdx) => (
                        <div key={subTask._id || sIdx} style={{ padding: "8px 0" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              marginBottom: "5px",
                              gap: 8,
                            }}
                          >
                            <strong>{subTask.name}</strong>
                            <span
                              style={{
                                backgroundColor: "#28a745",
                                color: "#fff",
                                borderRadius: "8px",
                                padding: "2px 8px",
                                fontSize: "12px",
                              }}
                            >
                              {subTask.taskCategory?.name || "N/A"}
                            </span>
                            <span
                              style={{
                                backgroundColor:
                                  subTask.done && subTask.checkdone
                                    ? "#28a745"
                                    : subTask.done && !subTask.checkdone
                                      ? "orange"
                                      : "red",
                                color: "#fff",
                                borderRadius: "8px",
                                padding: "2px 8px",
                                fontSize: "12px",
                              }}
                            >
                              {/* Trạng thái hiển thị */}
                              {subTask.done && subTask.checkdone
                                ? "Hoàn thành"
                                : subTask.done && !subTask.checkdone
                                  ? "Chờ duyệt"
                                  : "Đang thực hiện"}
                            </span>
                          </div>
                          {/* Thông tin chi tiết subTask */}
                          <div style={{ fontSize: "14px", color: "#777", marginBottom: 3 }}>
                            Ngày bắt đầu: {formatDateToDDMMYYYY(subTask.startDate)}
                          </div>
                          <div style={{ fontSize: "14px" }}>
                            Người thực hiện: {subTask.doer?.name || "N/A"}
                          </div>
                        </div>
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Không có công việc con
                      </Typography>
                    )}
                  </div>
                </AccordionDetails>
              </Accordion>
            ))
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
