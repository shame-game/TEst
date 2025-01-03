'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import LockPersonRoundedIcon from '@mui/icons-material/LockPersonRounded';
import Image from 'next/image';
import { Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import Link from 'next/link';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import dayjs from 'dayjs';
import { infoBoxStyle, infoBoxTitle, infoBoxNumber } from '../ui/press';
import { Pie_Chart } from '@/components/svg';
import Project_AddMember from '../components/Project_ID_Create';
import fetchApi from '@/utils/API_suport/fetchData';
import Popup_Form_0 from '@/utils/Extensions_UI/Popup_Form_0';
import "@/../public/Roboto-Light-normal";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

function formatDateToDDMMYYYY(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

function getStartOfWeek() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  const start = new Date(now.setDate(diff));
  start.setHours(0, 0, 0, 0);
  return start;
}
function getEndOfWeek() {
  const start = getStartOfWeek();
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}
function getStartOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
}
function getEndOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
}

export default function Main({ data, members, leader, user }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [tasksCache, setTasksCache] = useState({});
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [filterType, setFilterType] = useState('day');
  const [selectedUser, setSelectedUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUserForRole, setSelectedUserForRole] = useState(null);
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  const fieldsRole = useMemo(() => {
    return [
      {
        type: 'select',
        name: 'role',
        label: 'Vai trò',
        required: true,
        options: [
          { label: 'Quản lý', value: 1 },
          { label: 'Thành viên', value: 2 },
        ],
      },
    ];
  }, []);

  const allUsers = useMemo(() => {
    return [
      ...leader.map((item) => ({ ...item, DisplayRole: 'Quản lý' })),
      ...members.map((item) => ({ ...item, DisplayRole: 'Thành viên' })),
    ];
  }, [members, leader]);

  const filteredUsers = useMemo(() => {
    return allUsers.filter((userItem) => {
      const matchSearch = userItem.Name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchFilter = roleFilter ? userItem.DisplayRole === roleFilter : true;
      return matchSearch && matchFilter;
    });
  }, [allUsers, searchTerm, roleFilter]);

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };
  const handleUserClick = (user) => {
    setSelectedUser(user);
    setDialogOpen(true);
  };

  const handleOpenReport = useCallback(
    async (userId) => {
      setSelectedUserId(userId);
      setReportDialogOpen(true);
      if (!tasksCache[userId]) {
        try {
          const response = await fetchApi('/task_user', {
            method: 'POST',
            body: { project: data._id, userId },
          });
          setTasksCache((prev) => ({ ...prev, [userId]: response || [] }));
          setSelectedTasks(response || []);
        } catch (err) {
          console.error('Lỗi khi tải dữ liệu công việc:', err);
        }
      } else {
        setSelectedTasks(tasksCache[userId]);
      }
      setFilterType('day');
      setStartDate(new Date());
      setEndDate(new Date());
    },
    [data._id, tasksCache]
  );

  const handleCloseReport = () => {
    setReportDialogOpen(false);
  };

  const { totalTasks, completedTasks, pendingApprovalTasks, inProgressTasks } = useMemo(() => {
    let total = 0,
      completed = 0,
      pending = 0,
      inprogress = 0;
    filteredTasks.forEach((task) => {
      total++;
      if (task.checkerDone) {
        completed++;
      } else {
        if (task.done && !task.checkerDone) {
          pending++;
        } else {
          inprogress++;
        }
      }
    });
    return {
      totalTasks: total,
      completedTasks: completed,
      pendingApprovalTasks: pending,
      inProgressTasks: inprogress,
    };
  }, [filteredTasks]);

  const filterTasksByDate = useCallback(() => {
    if (!startDate || !endDate) {
      setFilteredTasks(selectedTasks);
      return;
    }
    const filtered = selectedTasks.filter((task) => {
      const taskDate = new Date(task.startDate);
      return taskDate >= startDate && taskDate <= endDate;
    });
    setFilteredTasks(filtered);
  }, [selectedTasks, startDate, endDate]);

  useEffect(() => {
    filterTasksByDate();
  }, [startDate, endDate, selectedTasks, filterTasksByDate]);

  const handleFilterRange = (type) => {
    setFilterType(type);
    switch (type) {
      case 'day':
        setStartDate(new Date());
        setEndDate(new Date());
        break;
      case 'week':
        setStartDate(getStartOfWeek());
        setEndDate(getEndOfWeek());
        break;
      case 'month':
        setStartDate(getStartOfMonth());
        setEndDate(getEndOfMonth());
        break;
      case 'all':
      default:
        setStartDate(null);
        setEndDate(null);
        setFilteredTasks(selectedTasks);
        break;
    }
  };

  const buildPdfTableRows = (tasks) => {
    const rows = [];
    tasks.forEach((task, index) => {
      rows.push([
        `${index + 1}`,
        task.name || 'N/A',
        task.description || '',
        task.taskCategory?.name || '',
        task.checkerDone ? 'Đã duyệt' : 'Chưa duyệt',
        formatDateToDDMMYYYY(task.startDate) || 'N/A',
      ]);
      if (task.subTask && task.subTask.length > 0) {
        task.subTask.forEach((sub, sIndex) => {
          rows.push([
            `   ${index + 1}.${sIndex + 1}`,
            sub.name || 'N/A',
            sub.description || '',
            sub.taskCategory?.name || '',
            sub.done && sub.checkdone ? 'Hoàn thành' : sub.done && !sub.checkdone ? 'Chờ duyệt' : 'Đang thực hiện',
            formatDateToDDMMYYYY(sub.startDate) || 'N/A',
          ]);
        });
      }
    });
    return rows;
  };

  const exportToPDF = () => {
    if (!filteredTasks || filteredTasks.length === 0) {
      alert('Không có công việc để xuất PDF.');
      return;
    }
    try {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      doc.setFont("Roboto-Light", "normal");
      doc.setFontSize(14);
      const title = 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM';
      const pageWidth = doc.internal.pageSize.getWidth();
      const titleWidth = doc.getTextWidth(title);
      doc.text(title, (pageWidth - titleWidth) / 2, 50);
      doc.setFontSize(12);
      const start = startDate ? formatDateToDDMMYYYY(startDate) : 'Tất cả';
      const end = endDate ? formatDateToDDMMYYYY(endDate) : 'Tất cả';
      doc.text('Báo cáo công việc', 40, 70);
      doc.text(`Thời gian: ${start} - ${end}`, 40, 90);
      const rows = buildPdfTableRows(filteredTasks);
      autoTable(doc, {
        startY: 110,
        head: [['STT', 'Tên công việc', 'Mô tả', 'Loại công việc', 'Trạng thái', 'Ngày bắt đầu']],
        body: rows,
        styles: {
          fontSize: 10,
        },
        margin: { left: 40, right: 40 },
      });
      console.log(doc);
      
      doc.save('BaoCaoCongViec.pdf');
    } catch (error) {
      console.error('Lỗi khi xuất PDF:', error);
      alert('Có lỗi xảy ra khi xuất PDF. Vui lòng kiểm tra console.');
    }
  };


  const handleEditRole = (userItem) => {
    setSelectedUserForRole(userItem);
    setIsFormOpen(true);
  };

  const handleSaveRole = async (formData) => {
    try {
      setIsLoadingForm(true);
      const payload = {
        targetUserId: selectedUserForRole?._id,
        role: formData.role,
        projectId: data._id,
      };
      await fetch('/api/changeRole', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      router.refresh();
      setIsFormOpen(false);
      setSelectedUserForRole(null);
    } catch (error) {
      alert('Lỗi khi đổi quyền: ' + error.message);
    } finally {
      setIsLoadingForm(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: 'white' }}>
        <p className="text_2" style={{ borderBottom: '1px solid #ccc', paddingBottom: 8, fontWeight: 'bold' }}>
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
              outline: 'none',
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
              outline: 'none',
            }}
          >
            <option value="">Tất cả</option>
            <option value="Quản lý">Quản lý</option>
            <option value="Thành viên">Thành viên</option>
          </select>
          <Project_AddMember project={data._id} users={user} members={allUsers} />
        </div>
      </div>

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
                <Image
                  src={userItem.avatar || 'https://lh3.googleusercontent.com/d/1S0ozenwGvDwjWs4F0hbe3E87MUt6cFvQ'}
                  alt="Avatar"
                  width={50}
                  height={50}
                  style={{ borderRadius: '50%' }}
                  priority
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
                  <IconButton size="small" onClick={() => handleUserClick(userItem)}>
                    <InfoRoundedIcon style={{ fontSize: 22 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Chỉnh sửa">
                  <IconButton size="small" onClick={() => handleEditRole(userItem)}>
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
              textAlign: 'center',
            }}
          >
            Không tìm thấy thành viên nào.
          </p>
        )}
      </div>

      <Dialog open={reportDialogOpen} onClose={handleCloseReport} maxWidth="lg" fullWidth>
        <div
          className="Title_Popup"
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid #ddd',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          Báo cáo công việc
          <div style={{ display: 'flex', gap: '6px' }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={['DatePicker', 'DatePicker']} sx={{ p: 0, alignItems: 'center' }}>
                <DatePicker
                  value={startDate ? dayjs(startDate) : null}
                  onChange={(newValue) => setStartDate(newValue ? newValue.toDate() : null)}
                  size="small"
                  slotProps={{
                    textField: {
                      size: 'small',
                      sx: { fontSize: '12px', width: '90px', marginLeft: '6px !important' },
                    },
                  }}
                />
                <div style={{ height: '100%', marginLeft: '8px' }} className="flexCenter text_2">
                  -
                </div>
                <DatePicker
                  value={endDate ? dayjs(endDate) : null}
                  onChange={(newValue) => setEndDate(newValue ? newValue.toDate() : null)}
                  size="small"
                  slotProps={{
                    textField: {
                      size: 'small',
                      sx: { fontSize: '12px', width: '90px', marginLeft: '6px !important' },
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange('day')}
              style={{
                backgroundColor: filterType === 'day' ? '#d8e2ff' : '',
                borderColor: filterType === 'day' ? '#3f51b5' : '',
              }}
            >
              Theo ngày
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange('week')}
              style={{
                backgroundColor: filterType === 'week' ? '#d8e2ff' : '',
                borderColor: filterType === 'week' ? '#3f51b5' : '',
              }}
            >
              Theo tuần
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange('month')}
              style={{
                backgroundColor: filterType === 'month' ? '#d8e2ff' : '',
                borderColor: filterType === 'month' ? '#3f51b5' : '',
              }}
            >
              Theo tháng
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange('all')}
              style={{
                backgroundColor: filterType === 'all' ? '#d8e2ff' : '',
                borderColor: filterType === 'all' ? '#3f51b5' : '',
              }}
            >
              Tất cả
            </Button>
            <Button size="small" variant="contained" onClick={exportToPDF}>
              Xuất PDF
            </Button>
          </div>
        </div>
        <DialogContent className="Wrap_Scroll_n" style={{ background: 'var(--background)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              marginBottom: '20px',
              gap: 10,
            }}
          >
            <div style={infoBoxStyle('#2196F3')}>
              <div style={infoBoxTitle}>Tổng</div>
              <div style={infoBoxNumber}>{totalTasks}</div>
            </div>
            <div style={infoBoxStyle('#4CAF50')}>
              <div style={infoBoxTitle}>Hoàn thành</div>
              <div style={infoBoxNumber}>{completedTasks}</div>
            </div>
            <div style={infoBoxStyle('#eec800')}>
              <div style={infoBoxTitle}>Chờ duyệt</div>
              <div style={infoBoxNumber}>{pendingApprovalTasks}</div>
            </div>
            <div style={infoBoxStyle('#9E9E9E')}>
              <div style={infoBoxTitle}>Đang thực hiện</div>
              <div style={infoBoxNumber}>{inProgressTasks}</div>
            </div>
          </div>
          {(!filteredTasks || filteredTasks.length === 0) ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px 0',
              }}
            >
              <Image
                src="https://lh3.googleusercontent.com/d/1U-VnSQPNONUr2jwuxg2eR0s4I7dLsF6o"
                alt="Không tìm thấy công việc"
                width={200}
                height={200}
                style={{ borderRadius: '50%' }}
                priority
              />
              <p
                style={{
                  color: '#555',
                  fontStyle: 'italic',
                  gridColumn: 'span 4',
                  textAlign: 'center',
                }}
              >
                Không tìm thấy công việc nào!
              </p>
            </div>
          ) : (
            filteredTasks.map((taskItem, idx) => (
              <Accordion key={taskItem._id || idx} sx={{ marginBottom: 1 }} defaultExpanded={idx === 0}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`panel-content-${idx}`} id={`panel-header-${idx}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <p className="text_3">
                      {taskItem.name?.length > 80 ? `${taskItem.name.substring(0, 80)}...` : taskItem.name}
                    </p>
                    <span
                      style={{
                        backgroundColor: taskItem.checkerDone ? '#28a745' : 'red',
                        color: '#fff',
                        borderRadius: '16px',
                        padding: '3px 8px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      {taskItem.checkerDone ? (
                        <>
                          <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
                          Đã duyệt
                        </>
                      ) : (
                        <>
                          <CancelRoundedIcon sx={{ fontSize: 19, color: 'white' }} />
                          Chưa duyệt
                        </>
                      )}
                    </span>
                  </div>
                </AccordionSummary>
                <AccordionDetails>
                  <Link href={`https://drive.google.com/drive/folders/${data.linkDrive}`} target="_blank">
                    <div
                      style={{
                        display: 'flex',
                        gap: 16,
                        padding: 12,
                        border: 'thin solid var(--background_1)',
                        borderRadius: 3,
                        background: 'white',
                        width: 'calc(100% - 24px)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 0.5 }}>
                        <img
                          src="https://assets.minimals.cc/public/assets/icons/apps/ic-app-drive.svg"
                          alt="drive-icon"
                          loading="lazy"
                        />
                        <div>Tài nguyên công việc</div>
                      </div>
                    </div>
                  </Link>
                  {taskItem.description && (
                    <div style={{ marginTop: 10, color: '#666', fontStyle: 'italic' }}>
                      Mô tả: {taskItem.description}
                    </div>
                  )}
                  <div style={{ borderLeft: '2px solid #ccc', paddingLeft: '10px', marginTop: 16 }}>
                    {taskItem.subTask && taskItem.subTask.length > 0 ? (
                      taskItem.subTask.map((subTask, sIdx) => (
                        <div key={subTask._id || sIdx} style={{ padding: '8px 0' }}>
                          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px', gap: 8 }}>
                            <strong>{subTask.name}</strong>
                            {subTask.taskCategory?.name && (
                              <span
                                style={{
                                  backgroundColor: '#28a745',
                                  color: '#fff',
                                  borderRadius: '8px',
                                  padding: '2px 8px',
                                  fontSize: '12px',
                                }}
                              >
                                {subTask.taskCategory.name}
                              </span>
                            )}
                            <span
                              style={{
                                backgroundColor:
                                  subTask.done && subTask.checkdone
                                    ? '#28a745'
                                    : subTask.done && !subTask.checkdone
                                    ? 'orange'
                                    : 'red',
                                color: '#fff',
                                borderRadius: '8px',
                                padding: '2px 8px',
                                fontSize: '12px',
                              }}
                            >
                              {subTask.done && subTask.checkdone
                                ? 'Hoàn thành'
                                : subTask.done && !subTask.checkdone
                                ? 'Chờ duyệt'
                                : 'Đang thực hiện'}
                            </span>
                          </div>
                          <div style={{ fontSize: '14px', color: '#777', marginBottom: 3 }}>
                            Ngày bắt đầu: {formatDateToDDMMYYYY(subTask.startDate)}
                          </div>
                          <div style={{ fontSize: '14px' }}>
                            Người thực hiện: {subTask.doer?.name || 'N/A'}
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

      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <div
          className="Title_Popup"
          style={{
            padding: 16,
            borderBottom: 'thin solid var(--background_1)',
            fontWeight: 'bold',
            fontSize: '18px',
          }}
        >
          Thông tin chi tiết
        </div>
        <DialogContent>
          {selectedUser ? (
            <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p>
                <strong>Họ và tên:</strong> {selectedUser.Name}
              </p>
              <p>
                <strong>Email:</strong> {selectedUser.Email || 'Không có thông tin'}
              </p>
              <p>
                <strong>Số điện thoại:</strong> {selectedUser.Phone || 'Không có thông tin'}
              </p>
              <p>
                <strong>Vai trò:</strong> {selectedUser.DisplayRole}
              </p>
              <p>
                <strong>Địa chỉ:</strong> {selectedUser.Address || 'Không có thông tin'}
              </p>
            </div>
          ) : (
            <p>Không có thông tin chi tiết.</p>
          )}
        </DialogContent>
      </Dialog>

      <Popup_Form_0
        open={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedUserForRole(null);
        }}
        title="Chỉnh sửa quyền"
        fields={fieldsRole}
        onSave={handleSaveRole}
        isLoading={isLoadingForm}
      />
    </div>
  );
}
