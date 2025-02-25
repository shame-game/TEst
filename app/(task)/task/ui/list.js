'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  IconButton,
  Divider,
  TablePagination,
  Dialog,
  CircularProgress,
  Backdrop,
  Link as MuiLink,
  Button,
  Snackbar,
  Badge,
  Drawer,
  Avatar,
} from '@mui/material';

import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import BorderColorRoundedIcon from '@mui/icons-material/BorderColorRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import LibraryAddCheckRoundedIcon from '@mui/icons-material/LibraryAddCheckRounded';
import AddBoxIcon from '@mui/icons-material/AddBox';
import EmailIcon from '@mui/icons-material/Email';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import FeedbackIcon from '@mui/icons-material/Feedback';
import UnarchiveRoundedIcon from '@mui/icons-material/UnarchiveRounded';
import PublicIcon from '@mui/icons-material/Public';
import mongoose from 'mongoose';

import Popup_Form_0 from '@/utils/form_0';
import fetchApi from '@/utils/fetchApi';
import { useRouter } from 'next/navigation';
import Checkdone from './checkdone';
import Task_Detailsb from './detail_taskclone';
import Task_Detail from './detail_task';
import Detail from '@/components/(taskmore)/detail';

import {
  getFtoF,
  getUserByProject,
  formatDateToDDMMYYYY,
  convertTime,
  renderIcon,
} from '@/function';


// Hàm rút gọn tên
function abbreviateName(fullName) {
  if (!fullName) return 'N/A';
  const nameParts = fullName.trim().split(/\s+/);
  const lastName = nameParts.pop();
  const initials = nameParts.map((part) => part[0].toUpperCase()).join('.');
  return `${initials}.${lastName}`;
}

/* 
 * Component HIỂN THỊ DỮ LIỆU 1 TASK CHA + LIST SUBTASK 
 */
function UI_Student_List({ 
  data, 
  types = [], 
  dataType = [], 
  userss = [], 
  token = '', 
  project = [], 
  dataFound = [], 
  user = '' 
}) {
  // Nếu không có dữ liệu, không render
  if (!data) return null;

  // Lấy router
  const router = useRouter();

  // Kiểm tra quyền
  const projectInfo = data.project?._id || data.project;
  const checkrole = projectInfo
    ? getFtoF(projectInfo, project, '_id')[0]?.leader?.filter((t) => t === user)
    : [];

  const checkrole_doer = user === data?.doer?._id || user === data?.doer;

  // State Popup / Dialog
  const [detail, setDetail] = useState(false);
  const [openDetailSubTask, setOpenDetailSubTask] = useState(false);
  const [selectedSubTask, setSelectedSubTask] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null); // menu công việc Cha
  const openMainMenu = Boolean(anchorEl);

  const [anchorElSub, setAnchorElSub] = useState(null); // menu công việc Con
  const openSubMenu = Boolean(anchorElSub);

  // Các state mở form
  const [u_Task, u_Taskset] = useState(false);    // Sửa Task cha
  const [c_Taskc, c_Taskcset] = useState(false);  // Tạo Task con
  const [u_Taskc, u_Taskcset] = useState(false);  // Sửa Task con
  const [id_sub, setid_sub] = useState('');       // id subTask khi sửa

  const [u_Taskc_form, u_Taskc_formset] = useState(null);

  // State Hiển thị Subtask
  const [subTask, setSubTask] = useState(false);

  // Nhận xét
  const [Feedback, setFeedback] = useState(false);
  const [Feedbackcontent, setFeedbackcontent] = useState({});

  // Form nhận xét
  const [c_feedback, c_feedbackset] = useState(false);
  const [u_feedback, u_feedbackset] = useState(false);

  // Loading
  const [isLoading, setIsLoading] = useState(false);

  // Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const handleSnackbarClose = () => setSnackbarOpen(false);

  // Dialog Gửi thông báo
  const [openSendDialog, setOpenSendDialog] = useState(false);
  const [preparedMessage, setPreparedMessage] = useState('');

  // Mở menu hành động công việc cha
  const handleClickMainMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMainMenu = () => {
    setAnchorEl(null);
  };

  // Mở menu hành động công việc con
  const handleOpenSubMenu = (event, t) => {
    setAnchorElSub(event.currentTarget);
    setSelectedSubTask(t);
  };
  const handleCloseSubMenu = () => {
    setAnchorElSub(null);
    setSelectedSubTask(null);
  };

  // Mở / Đóng dialog chi tiết công việc cha
  const openDetail = () => {
    setAnchorEl(null);
    setDetail(true);
  };
  const detailClose = () => setDetail(false);

  // Mở / Đóng dialog chi tiết công việc con
  const handleOpenDetailsb = (subtask) => {
    setSelectedSubTask(subtask);
    setOpenDetailSubTask(true);
    setAnchorElSub(null);
  };
  const detailClosesb = () => setOpenDetailSubTask(false);

  // Mở / đóng danh sách subtask
  const openSubTask = () => setSubTask((prev) => !prev);

  // Tìm doer
  let doerfull = null;
  if (data?.doer) {
    doerfull = userss.find(
      (userItem) => userItem._id === data.doer?._id || userItem._id === data.doer
    );
  }

  // Lấy tên project
  let projects = project.find((p) => p._id === data?.project?._id || p._id === data.project);
  projects = projects || { name: 'Không xác định', noti: { id: '', name: '' } };

  // Tên checker
  let checkerName = 'Không xác định';
  const foundChecker = userss.find((u) => u._id === data?.checker);
  if (foundChecker) {
    checkerName = foundChecker.Name;
  }

  // Lấy Type công việc
  let taskType = 'Không xác định';
  const foundType = types.find((tt) => tt._id.toLowerCase() === data.taskCategory?.toLowerCase());
  if (foundType) {
    taskType = foundType.name;
  }

  // Xử lý hiển thị thời gian
  let startDate = data?.startDate ? formatDateToDDMMYYYY(data.startDate) : 'N/A';
  let endDate = data?.endDate ? formatDateToDDMMYYYY(data.endDate) : 'N/A';

  // Danh sách user trong project => để hiển thị option
  const userInProject = getUserByProject(userss, project, data) || [];

  // Lấy uniqueTypes cho Subtask (các icon)
  const uniqueTypes = [];
  if (data?.subTask?.length) {
    data.subTask.forEach((sub) => {
      if (Array.isArray(sub?.foundation)) {
        sub.foundation.forEach((f) => {
          const t = f.type;
          if (!uniqueTypes.includes(t)) {
            uniqueTypes.push(t);
          }
        });
      }
    });
  }

  // Tính toán tiến độ
  let tr = 0;
  let al = 0;
  if (data?.subTask?.length) {
    data.subTask.forEach((t) => {
      if (t.checkdone?.length) {
        tr++;
      }
      al++;
    });
  }
  let pe = '0%';
  if (al !== 0) {
    pe = ((tr / al) * 100).toFixed(2) + '%';
  }

  // Form SỬA công việc Cha
  const typess = dataType.map((item) => ({ label: item.name, value: item._id }));
  const doers =
    userInProject.length > 0
      ? userInProject.map((item) => ({ label: item.Name, value: item._id }))
      : userss.map((item) => ({ label: item.Name, value: item._id }));

  const typeUpdate = typess.find((e) => e.label === taskType);
  const fields = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên công việc',
      defaultValue: data?.name || '',
      required: true,
    },
    {
      type: 'select',
      name: 'taskCategory',
      label: 'Loại công việc',
      required: true,
      defaultValue: typeUpdate?.value || '',
      options: typess,
    },
    {
      type: 'select',
      name: 'doer',
      label: 'Người thực hiện',
      required: true,
      defaultValue: doerfull?._id || '',
      options: doers,
    },
    {
      type: 'date',
      name: 'startDate',
      label: 'Thời gian bắt đầu',
      defaultValue: data?.startDate?.split('T')[0] || '',
      required: true,
    },
    {
      type: 'date',
      name: 'endDate',
      label: 'Thời gian kết thúc',
      defaultValue: data?.endDate?.split('T')[0] || '',
      required: true,
    },
    {
      type: 'textarea',
      name: 'detail',
      label: 'Chi tiết công việc',
      defaultValue: data?.detail || '',
      required: true,
    },
    {
      type: 'textarea',
      name: 'notes',
      defaultValue: data?.notes || '',
      label: 'Ghi chú',
    },
  ];

  // Form TẠO công việc con
  const maxFoundList = dataFound.map((item) => ({ label: item.name, value: item._id }));
  const create_t = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên công việc',
      required: true,
    },
    {
      type: 'select',
      name: 'taskCategory',
      label: 'Loại công việc',
      required: true,
      options: typess,
    },
    {
      type: 'select',
      name: 'doer',
      label: 'Người thực hiện',
      required: true,
      options: doers,
      defaultValue: doerfull?._id || '',
    },
    {
      type: 'multi-select',
      name: 'hobbies',
      label: 'Nền tảng',
      options: maxFoundList,
    },
    {
      type: 'date',
      name: 'startDate',
      label: 'Thời gian bắt đầu',
      defaultValue: data?.startDate?.split('T')[0] || '',
      required: true,
    },
    {
      type: 'date',
      name: 'endDate',
      label: 'Thời gian kết thúc',
      defaultValue: data?.endDate?.split('T')[0] || '',
      required: true,
    },
    {
      type: 'textarea',
      name: 'detail',
      label: 'Chi tiết công việc',
      required: true,
    },
    {
      type: 'textarea',
      name: 'notes',
      label: 'Ghi chú',
    },
  ];

  // Form nhận xét (tạo)
  const feedback_c = [
    {
      type: 'input',
      name: 'title',
      label: 'Tiêu đề',
      required: true,
    },
    {
      type: 'textarea',
      name: 'content',
      label: 'Nội dung nhận xét',
      required: true,
    },
    {
      type: 'radio',
      name: 'senZalo',
      label: 'Gửi nhận xét tới người thực hiện',
      options: [
        { label: 'Gửi', value: 1 },
        { label: 'Không gửi', value: 2 },
      ],
      defaultValue: 2,
      required: true,
      horizontal: true,
    },
  ];

  /* ---------------------------------------
   *   Các hàm tương tác với API / Handler
   ----------------------------------------*/

  // Tạo công việc con
  const handleSave_t = async (datas) => {
    if (!data?._id) return;
    const filteredData = datas.hobbies?.map((id) => dataFound.find((item) => item._id === id));
    datas.foundation = filteredData || [];
    delete datas.hobbies;
    datas.id = data?._id;

    setIsLoading(true);
    try {
      const response = await fetch('/api/task_clone_c', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ taskId: data._id, subTask: datas, source: 1 }),
      });
      if (response.ok) {
        // Làm mới dữ liệu
        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        setSnackbarOpen(true);
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Sửa công việc cha
  const handleSave = async (datas) => {
    if (!data?._id) return;
    datas.id = data._id;

    setIsLoading(true);
    try {
      await fetchApi('/task_u', { method: 'POST', body: JSON.stringify(datas) });
      if (typeof window?.Re_Task_Read_One === 'function') {
        window.Re_Task_Read_One(datas.id);
      }
      router.refresh();
      setSnackbarOpen(true);
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Sửa công việc con
  const update_taskclone_save = async (datax) => {
    if (!data?._id) return;
    datax.id = id_sub;
    datax.foundation = datax.hobbies?.map((id) => dataFound.find((item) => item._id === id)) || [];
    delete datax.hobbies;

    setIsLoading(true);
    try {
      await fetchApi('/task_clone_u', {
        method: 'PUT',
        body: JSON.stringify({ id: data._id, data: datax }),
      });
      if (typeof window?.Re_Task_Read_One === 'function') {
        window.Re_Task_Read_One(data._id);
      }
      if (typeof window?.Re_Task_Read_All === 'function') {
        window.Re_Task_Read_All();
      }
      router.refresh();
      setSnackbarOpen(true);
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Xóa công việc con
  const task_deleteclone = async (subId) => {
    if (!data?._id) return;
    setIsLoading(true);
    try {
      await fetchApi('/task_clone_d', {
        method: 'DELETE',
        body: JSON.stringify({ subId, id: data._id }),
      });
      if (typeof window?.Re_Task_Read_One === 'function') {
        window.Re_Task_Read_One(data._id);
      }
      router.refresh();
      setSnackbarOpen(true);
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Check done công việc con (dành cho người thực hiện)
  const task_checkdoneclone = async (subId, done) => {
    if (!data?._id) return;
    setIsLoading(true);

    if (done) {
      alert('Công việc này đã hoàn thành');
      setIsLoading(false);
      return;
    }

    if (checkrole_doer) {
      try {
        await fetchApi('/done_clone', {
          method: 'POST',
          body: JSON.stringify({ subId, id: data._id }),
        });
        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        setSnackbarOpen(true);
      } catch (error) {
        alert(`Đã xảy ra lỗi: ${error.message}`);
      }
    } else {
      alert('Bạn không phải người thực hiện');
    }
    setIsLoading(false);
  };

  // Gửi nhận xét (create feedback)
  const feedback_back = async (datas) => {
    if (!Feedbackcontent?._id) return;
    setIsLoading(true);

    // Gửi zalo
    if (datas.senZalo === 1 && doerfull?.Phone) {
      let mes = `[📌 NHẬN XÉT CÔNG VIỆC 📌]
• Công việc: ${Feedbackcontent.name}
• Thời gian thực hiện: ${formatDateToDDMMYYYY(Feedbackcontent.startDate)} - ${formatDateToDDMMYYYY(Feedbackcontent.endDate)}
• Người thực hiện: ${doerfull?.Name || '...'}
• Mô tả công việc: ${Feedbackcontent.detail}
• Tiêu đề nhận xét: ${datas.title}
• Nội dung nhận xét: ${datas.content}
• Người nhận xét: ${
  getFtoF(user, userss, '_id')[0]?.Name || '...'
}`;
      mes = encodeURIComponent(mes);
      let url = `https://script.google.com/macros/s/AKfycbzT8Xv5_cFtyLZpYyu6czfMq9k_ej5dI4dWfvnOhwPuBLJNzLsIQ4AXK6-BPtZWx3SI/exec?mes=${mes}&phone=${doerfull.Phone}`;
      try {
        const response = await fetch(url);
        if (!response.ok) {
          const errorData = await response.json();
          alert(`Gửi Zalo lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
        }
      } catch (error) {
        alert(`Gửi Zalo lỗi: ${error.message}`);
      }
    }

    // Lưu feedback
    const ID = new mongoose.Types.ObjectId().toString();
    datas._id = ID;
    datas.createBy = user;
    datas.createdAt = new Date().toISOString();
    delete datas.senZalo;

    try {
      let response = await fetch('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({ subId: Feedbackcontent._id, feedback: datas }),
      });
      if (response.ok) {
        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        setSnackbarOpen(true);
        // Cập nhật local
        setFeedbackcontent((prev) => ({
          ...prev,
          feedback: prev.feedback ? [...prev.feedback, datas] : [datas],
        }));
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Xóa công việc Cha
  const deleteTask = async () => {
    if (!data?._id) return;
    setIsLoading(true);
    try {
      const response = await fetch(`https://todo.tr1nh.net/api/task/${data._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        setSnackbarOpen(true);
        if (typeof window?.Re_Task_Read_User === 'function') {
          window.Re_Task_Read_User();
        }
        router.refresh();
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Checker done (nút duyệt)
  const checkerDone = async () => {
    if (!checkrole?.length || !data?._id) {
      alert('Bạn không có quyền thực hiện hành động này!');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`https://todo.tr1nh.net/api/task/${data._id}/checker-done`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        // Gửi thông báo Zalo group nếu cài đặt
        if (projects?.noti?.a === '1' && projects.noti.id) {
          let mes = `[📌 THÔNG TIN CÔNG VIỆC DỰ ÁN ${projects.name} 📌]
• Công việc: ${data.name}
• Thời gian thực hiện: ${startDate} - ${endDate}
• Người thực hiện: ${doerfull?.Name || '...'}
• Mô tả công việc: ${data.detail}
• Thư mục tài nguyên: https://drive.google.com/drive/folders/${data.linkDrive || ''}
• Trạng thái: Đã duyệt`;
          mes = encodeURIComponent(mes);
          let url = `https://script.google.com/macros/s/AKfycby1yTqyH2vhH281z51caf8WciPPFxxPd_34LE6ZOe2M-UYWEILy7q3-O3lH7zhYnTBmPA/exec?mes=${mes}&group=${projects.noti.id}`;
          try {
            const resZalo = await fetch(url);
            if (!resZalo.ok) {
              const errZalo = await resZalo.json();
              alert(`Gửi Zalo group lỗi: ${errZalo.mes || errZalo.message || 'Không xác định'}`);
            }
          } catch (error) {
            alert(`Gửi Zalo group lỗi: ${error.message}`);
          }
        }

        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        setSnackbarOpen(true);
      } else {
        alert('Duyệt công việc thất bại');
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Gửi thông báo
  const handleOpenSendDialog = (t) => {
    if (!t || !projects?.name) return;
    // Tìm doer
    let doerObj = doerfull || { Name: '...', Phone: '' };
    // Soạn nội dung
    const start = t.startDate ? formatDateToDDMMYYYY(t.startDate) : '...';
    const end = t.endDate ? formatDateToDDMMYYYY(t.endDate) : '...';
    setPreparedMessage(
      `[📌 THÔNG BÁO CÔNG VIỆC ${t?.subTask ? 'CON' : 'CHA'} ${projects.name} 📌]
• Công việc: ${t.name}
• Thời gian thực hiện: ${start} - ${end}
• Người thực hiện: ${doerObj.Name}
• Mô tả công việc: ${t.detail || ''}
• Thư mục tài nguyên: https://drive.google.com/drive/folders/${data.linkDrive || ''}
${t.done ? `• Link duyệt: https://dm.s4h.edu.vn/task/${t?.subTask ? 'tas_' : 'sub_'}${t._id}` : ''}`
    );
    setOpenSendDialog(true);
  };
  const handleCloseSendDialog = () => setOpenSendDialog(false);

  // Xác nhận gửi tin nhắn
  const handleConfirmSend = async (mes) => {
    setIsLoading(true);
    let phoneNumber = doerfull?.Phone || '';
    let groupId = projects?.noti?.id || '';

    // encode
    let encodedMes = encodeURIComponent(mes);
    let url = `https://script.google.com/macros/s/AKfycbxIzUh_AcHaN87lonxg96Sh7fFK0aTc6ZWOAKnb7OqHlAdv3SE0Qclwz9bgjCEZ33SbuQ/exec?phone=${phoneNumber}&mes=${encodedMes}&group=${groupId}`;
    try {
      const response = await fetch(url);
      setOpenSendDialog(false);
      if (response.ok) {
        setSnackbarOpen(true);
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Drawer hiển thị nhận xét
  const toggleDrawer = (open) => () => {
    setFeedback(open);
  };

  // Menu cho feedback
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedFeedback, setSelectedFeedback] = useState({});
  const handleMenuOpen = (event, t) => {
    setMenuAnchor(event.currentTarget);
    setSelectedFeedback(t);
  };
  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  // Form cập nhật feedback
  const feedback_up = [
    {
      type: 'input',
      name: 'title',
      label: 'Tiêu đề',
      required: true,
      defaultValue: selectedFeedback?.title || '',
    },
    {
      type: 'textarea',
      name: 'content',
      label: 'Nội dung nhận xét',
      required: true,
      defaultValue: selectedFeedback?.content || '',
    },
    {
      type: 'radio',
      name: 'senZalo',
      label: 'Gửi nhận xét tới người thực hiện',
      options: [
        { label: 'Gửi', value: 1 },
        { label: 'Không gửi', value: 2 },
      ],
      defaultValue: 2,
      required: true,
      horizontal: true,
    },
  ];

  // Xóa feedback
  const feedback_d = async () => {
    if (!selectedFeedback?._id) return;
    setIsLoading(true);

    try {
      const response = await fetch('/api/feedback_d', {
        method: 'DELETE',
        body: JSON.stringify({ id: selectedFeedback._id }),
      });
      if (response.ok) {
        setSnackbarOpen(true);
        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        // Loại bỏ cục bộ
        setFeedbackcontent((prev) => ({
          ...prev,
          feedback: prev.feedback?.filter((item) => item._id !== selectedFeedback._id) || [],
        }));
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Cập nhật feedback
  const feedback_u = async (datas) => {
    if (!Feedbackcontent?._id || !selectedFeedback?._id) return;
    setIsLoading(true);

    // Gửi Zalo
    if (datas.senZalo === 1 && doerfull?.Phone) {
      let mes = `[📌 NHẬN XÉT CÔNG VIỆC 📌]
• Công việc: ${Feedbackcontent.name}
• Thời gian thực hiện: ${formatDateToDDMMYYYY(Feedbackcontent.startDate)} - ${formatDateToDDMMYYYY(Feedbackcontent.endDate)}
• Người thực hiện: ${doerfull?.Name || '...'}
• Mô tả công việc: ${Feedbackcontent.detail}
• Tiêu đề nhận xét: ${datas.title}
• Nội dung nhận xét: ${datas.content}
• Người nhận xét: ${
  getFtoF(user, userss, '_id')[0]?.Name || '...'
}`;
      mes = encodeURIComponent(mes);
      let url = `https://script.google.com/macros/s/AKfycbzT8Xv5_cFtyLZpYyu6czfMq9k_ej5dI4dWfvnOhwPuBLJNzLsIQ4AXK6-BPtZWx3SI/exec?mes=${mes}&phone=${doerfull.Phone}`;
      try {
        const response = await fetch(url);
        if (!response.ok) {
          const errorData = await response.json();
          alert(`Gửi Zalo lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
        }
      } catch (error) {
        alert(`Gửi Zalo lỗi: ${error.message}`);
      }
    }

    delete datas.senZalo;
    datas.createBy = user;
    datas.createdAt = new Date().toISOString();

    // Cập nhật feedback
    try {
      const response = await fetch('/api/feedback_u', {
        method: 'PUT',
        body: JSON.stringify({ id: selectedFeedback._id, data: datas }),
      });
      if (response.ok) {
        setSnackbarOpen(true);
        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        // Update local
        setFeedbackcontent((prev) => ({
          ...prev,
          feedback: prev.feedback
            ? prev.feedback.map((item) =>
                item._id === selectedFeedback._id ? { ...item, ...datas } : item
              )
            : [],
        }));
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Đăng công việc
  const [up_task, up_taskset] = useState(false);
  const [detail_more, setdetail_more] = useState(false);
  const [jobmore, setjobmore] = useState(null);

  const up_task_f = [
    {
      type: 'input',
      name: 'contact',
      label: 'Liên hệ',
      required: true,
      defaultValue: getFtoF(user, userss, '_id')[0]?.Phone || '',
    },
    {
      type: 'date',
      name: 'deadline',
      label: 'Hạn cuối',
      required: true,
      defaultValue: data?.endDate?.split('T')[0] || '',
    },
    {
      type: 'textarea',
      name: 'description',
      label: 'Mô tả',
      required: true,
      defaultValue: data?.detail || '',
    },
    {
      type: 'textarea',
      name: 'request',
      label: 'Yêu cầu',
      required: true,
    },
    {
      type: 'textarea',
      name: 'interest',
      label: 'Quyền lợi',
      required: true,
    },
  ];

  const up_task_h = async (datax) => {
    if (!Feedbackcontent?._id || !data?._id) return;
    setIsLoading(true);
    datax.name = Feedbackcontent.name;
    datax.type = Feedbackcontent.taskCategory;
    datax.sub = Feedbackcontent._id;
    datax.idtask = data._id;

    try {
      const response = await fetch('/api/taskmore_c', {
        method: 'POST',
        body: JSON.stringify(datax),
      });
      if (response.ok) {
        if (typeof window?.Re_Task_Read_One === 'function') {
          window.Re_Task_Read_One(data._id);
        }
        router.refresh();
        setSnackbarOpen(true);
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Checkdone Checker (riêng subtask) - hiển thị popup
  const [checkdone_clonepopup, setcheckdone_clonepopup] = useState(false);
  const [subFS, setsubFS] = useState({});

  return (
    <>
      {/* HÀNG CHA */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: 'thin solid',
          borderTop: 'thin solid',
          borderColor: 'var(--border)',
          textDecoration: 'none',
          backgroundColor: pe === '100%' ? '#d2ffd2' : 'white',
          transition: 'all .2s linear',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: pe === '100%' ? '#b2efb2' : 'var(--background)',
          },
        }}
      >
        <div
          style={{
            padding: '14px 0 14px 8px',
            display: 'flex',
            flex: 6.3,
            color: 'var(--text)',
          }}
          onClick={openSubTask}
        >
          <Box sx={{ flex: '.7', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>
              {projects?.name?.length > 15
                ? `${projects.name.slice(0, 15)}...`
                : projects?.name || ''}
            </p>
          </Box>

          <Box sx={{ flex: '1.6', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>
              {data?.name?.length > 45 ? `${data.name.slice(0, 45)}...` : data?.name || ''}
            </p>
          </Box>

          <Box sx={{ flex: '1', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>
              {startDate} - {endDate}
            </p>
          </Box>

          <Box sx={{ flex: '.6', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>{taskType}</p>
          </Box>

          <Box sx={{ flex: '.6', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>{abbreviateName(doerfull?.Name)}</p>
          </Box>

          <Box sx={{ flex: '.6', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>{pe}</p>
          </Box>

          <Box sx={{ flex: '.6', display: 'flex', alignItems: 'center' }}>
            <p style={{ fontSize: 14 }}>{abbreviateName(checkerName)}</p>
          </Box>

          <Box
            sx={{
              flex: '.6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            {uniqueTypes.length > 0 ? (
              uniqueTypes.map((type, index) => renderIcon(type, index))
            ) : (
              <p style={{ fontSize: 14 }}>-</p>
            )}
          </Box>
        </div>

        {/* NÚT HÀNH ĐỘNG CHO CÔNG VIỆC CHÍNH */}
        <Box
          sx={{
            flex: '1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '500',
            pr: 1,
          }}
        >
          <Box sx={{ flex: 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tooltip title="Được duyệt">
              <IconButton size="small" sx={{ p: 0.8 }} onClick={checkerDone}>
                <LibraryAddCheckRoundedIcon
                  fontSize="small"
                  sx={{ color: data?.checkerDone ? 'green' : 'unset' }}
                />
              </IconButton>
            </Tooltip>

            {data?.linkDrive && (
              <Tooltip title="Drive">
                <MuiLink
                  href={`https://drive.google.com/drive/folders/${data.linkDrive}`}
                  target="_blank"
                >
                  <IconButton size="small" sx={{ p: 0.8 }}>
                    <FolderRoundedIcon fontSize="small" />
                  </IconButton>
                </MuiLink>
              </Tooltip>
            )}

            <Tooltip title="Gửi thông báo">
              <IconButton size="small" sx={{ p: 0.8 }} onClick={() => handleOpenSendDialog(data)}>
                <EmailIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          <div style={{ flex: 0.3, display: 'flex', justifyContent: 'center' }}>
            <Tooltip title="Hành động">
              <IconButton
                onClick={handleClickMainMenu}
                size="small"
                aria-controls={openMainMenu ? 'account-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={openMainMenu ? 'true' : undefined}
              >
                <MoreVertIcon />
              </IconButton>
            </Tooltip>
          </div>

          <Menu
            anchorEl={anchorEl}
            id="account-menu"
            open={openMainMenu}
            onClose={handleCloseMainMenu}
            slotProps={{
              paper: {
                elevation: 0,
                sx: {
                  overflow: 'visible',
                  filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                  mt: 1.5,
                  '& .MuiAvatar-root': {
                    width: 32,
                    height: 32,
                    ml: -0.5,
                    mr: 1,
                  },
                  '&::before': {
                    content: '""',
                    display: 'block',
                    position: 'absolute',
                    top: 0,
                    right: 14,
                    width: 10,
                    height: 10,
                    bgcolor: 'background.paper',
                    transform: 'translateY(-50%) rotate(45deg)',
                    zIndex: 0,
                  },
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={openDetail}>
              <ListItemIcon>
                <InfoRoundedIcon fontSize="small" />
              </ListItemIcon>
              Xem chi tiết
            </MenuItem>

            <MenuItem
              onClick={() => {
                if (checkrole?.length || checkrole_doer) {
                  handleCloseMainMenu();
                  u_Taskset(true);
                } else {
                  alert('Bạn không có quyền thực hiện thao tác này!');
                }
              }}
            >
              <ListItemIcon>
                <BorderColorRoundedIcon fontSize="small" />
              </ListItemIcon>
              Sửa công việc
            </MenuItem>

            <MenuItem
              onClick={() => {
                if (checkrole?.length || checkrole_doer) {
                  handleCloseMainMenu();
                  c_Taskcset(true);
                } else {
                  alert('Bạn không có quyền thực hiện thao tác này!');
                }
              }}
            >
              <ListItemIcon>
                <AddBoxIcon fontSize="small" />
              </ListItemIcon>
              Tạo công việc con
            </MenuItem>

            <Divider />

            <MenuItem
              sx={{ color: '#b01b1b' }}
              onClick={() => {
                if (checkrole?.length || checkrole_doer) {
                  deleteTask();
                } else {
                  alert('Bạn không có quyền thực hiện thao tác này!');
                }
              }}
            >
              <ListItemIcon>
                <DeleteRoundedIcon sx={{ color: '#b01b1b' }} fontSize="small" />
              </ListItemIcon>
              Xóa công việc
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Dialog sửa công việc Cha */}
      <Popup_Form_0
        open={u_Task}
        onClose={() => u_Taskset(false)}
        title="Sửa thông tin công việc"
        fields={fields}
        onSave={handleSave}
      />

      {/* Dialog tạo công việc Con */}
      <Popup_Form_0
        open={c_Taskc}
        onClose={() => c_Taskcset(false)}
        title="Tạo công việc con"
        fields={create_t}
        onSave={handleSave_t}
      />

      {/* Khi click vào tên công việc => hiển thị subtask */}
      {subTask && (
        <Box
          sx={{
            mx: 2,
            my: 0.3,
            border: 'thin solid var(--background_1)',
            display: 'flex',
            flexDirection: 'column',
            gap: 0.2,
          }}
        >
          {data?.subTask?.length ? (
            data.subTask.map((t, idx) => {
              const checkdone = t?.checkdone?.length
                ? t.checkdone[t.checkdone.length - 1].status
                : false;

              // icon
              const foundationIconList = t?.foundation?.map((item) => item.type) || [];
              const uniqueIcon = [...new Set(foundationIconList)];

              // Chuẩn bị data cho popup sửa
              let foundupx = t?.foundation?.map((item) => ({
                label: item.name,
                value: item._id,
              }));
              let maxfoindx = dataFound.map((item) => ({
                label: item.name,
                value: item._id,
              }));

              // Doer
              const doerSub = getFtoF(t.doer, userss, '_id')[0];
              const doerSubName = doerSub ? abbreviateName(doerSub.Name) : '...';
              const doerSubChecker = abbreviateName(checkerName);

              const subStart = t.startDate ? formatDateToDDMMYYYY(t.startDate) : '...';
              const subEnd = t.endDate ? formatDateToDDMMYYYY(t.endDate) : '...';

              return (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: '#efffd2',
                    transition: 'all .2s linear',
                    cursor: 'pointer',
                  }}
                >
                  {/* INFO SUBTASK */}
                  <div
                    style={{
                      padding: '12px 0 12px 16px',
                      display: 'flex',
                      flex: 6.3,
                    }}
                  >
                    <Box sx={{ flex: '1.8', display: 'flex', alignItems: 'center' }}>
                      <p style={{ fontSize: 14 }}>
                        {t?.name?.length > 50 ? `${t.name.slice(0, 50)}...` : t?.name || ''}
                      </p>
                    </Box>

                    <Box sx={{ flex: '.85', display: 'flex', alignItems: 'center' }}>
                      <p style={{ fontSize: 14 }}>
                        {subStart} - {subEnd}
                      </p>
                    </Box>

                    <Box sx={{ flex: '.5', display: 'flex', alignItems: 'center' }}>
                      <p style={{ fontSize: 14 }}>
                        {getFtoF(t.taskCategory, types, '_id')[0]?.name || '...'}
                      </p>
                    </Box>

                    <Box sx={{ flex: '.5', display: 'flex', alignItems: 'center' }}>
                      <p style={{ fontSize: 14 }}>{doerSubName}</p>
                    </Box>

                    <Box sx={{ flex: '.5', display: 'flex', alignItems: 'center' }}>
                      <p style={{ fontSize: 14 }}>
                        {t.done
                          ? 'Đã hoàn thành'
                          : !t.done && t.publist
                          ? 'Đăng công khai'
                          : 'Chưa hoàn thành'}
                      </p>
                    </Box>

                    <Box sx={{ flex: '.5', display: 'flex', alignItems: 'center' }}>
                      <p style={{ fontSize: 14 }}>{doerSubChecker}</p>
                    </Box>

                    <Box
                      sx={{
                        flex: '.5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                      }}
                    >
                      {uniqueIcon.length > 0 ? (
                        uniqueIcon.map((ic, idx2) => renderIcon(ic, idx2))
                      ) : (
                        <p style={{ fontSize: 14 }}>-</p>
                      )}
                    </Box>
                  </div>

                  {/* MENU SUBTASK */}
                  <Box
                    sx={{
                      flex: '.93',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 500,
                      gap: 1,
                      pr: 1,
                    }}
                  >
                    <Box
                      sx={{
                        flex: '1.1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {t.publist && !t.done && (
                        <Tooltip title="Xem trạng thái">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setdetail_more(true);
                              setjobmore({ data: t.publist });
                            }}
                          >
                            <PublicIcon
                              fontSize="small"
                              sx={{ color: t.done ? 'green' : 'unset' }}
                            />
                          </IconButton>
                        </Tooltip>
                      )}

                      {checkrole_doer && !checkrole?.length && (
                        <Tooltip title="Hoàn thành">
                          <IconButton
                            size="small"
                            onClick={() => task_checkdoneclone(t._id, t.done)}
                          >
                            <AssignmentTurnedInRoundedIcon
                              fontSize="small"
                              sx={{ color: t.done ? 'green' : 'unset' }}
                            />
                          </IconButton>
                        </Tooltip>
                      )}

                      {checkrole?.length > 0 && (
                        <Tooltip title="Duyệt công việc">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setsubFS(t);
                              setcheckdone_clonepopup(true);
                            }}
                          >
                            <LibraryAddCheckRoundedIcon
                              fontSize="small"
                              sx={{ color: checkdone ? 'green' : 'unset' }}
                            />
                          </IconButton>
                        </Tooltip>
                      )}

                      <Tooltip title="Gửi thông báo">
                        <IconButton size="small" onClick={() => handleOpenSendDialog(t)}>
                          <EmailIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip
                        title="Nhận xét"
                        onClick={() => {
                          setFeedback(true);
                          setFeedbackcontent(t);
                        }}
                      >
                        <IconButton size="small">
                          <Badge
                            badgeContent={t?.feedback?.length || 0}
                            color="primary"
                            max={999}
                          >
                            <FeedbackIcon fontSize="small" />
                          </Badge>
                        </IconButton>
                      </Tooltip>
                    </Box>

                    <div style={{ flex: '.2' }}>
                      <Tooltip title="Hành động">
                        <IconButton
                          onClick={(e) => handleOpenSubMenu(e, t)}
                          size="small"
                          aria-controls={openSubMenu ? 'sub-task-menu' : undefined}
                          aria-haspopup="true"
                          aria-expanded={openSubMenu ? 'true' : undefined}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Tooltip>
                    </div>
                    <Menu
                      id="sub-task-menu"
                      anchorEl={anchorElSub}
                      open={openSubMenu && selectedSubTask?._id === t._id}
                      onClose={handleCloseSubMenu}
                      slotProps={{
                        paper: {
                          elevation: 0,
                          sx: {
                            overflow: 'visible',
                            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                            mt: 1.5,
                            '& .MuiAvatar-root': {
                              width: 32,
                              height: 32,
                              ml: -0.5,
                              mr: 1,
                            },
                            '&::before': {
                              content: '""',
                              display: 'block',
                              position: 'absolute',
                              top: 0,
                              right: 14,
                              width: 10,
                              height: 10,
                              bgcolor: 'background.paper',
                              transform: 'translateY(-50%) rotate(45deg)',
                              zIndex: 0,
                            },
                          },
                        },
                      }}
                      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                      <MenuItem onClick={() => handleOpenDetailsb(t)}>
                        <ListItemIcon>
                          <InfoRoundedIcon fontSize="small" />
                        </ListItemIcon>
                        Xem chi tiết
                      </MenuItem>

                      <MenuItem
                        onClick={() => {
                          if (checkrole?.length || checkrole_doer) {
                            handleCloseSubMenu();
                            u_Taskcset(true);
                            setid_sub(t._id);
                            u_Taskc_formset(
                              Update_taskclone({
                                id: t._id,
                                name: t?.name || '',
                                type: t?.taskCategory || '',
                                optype: typess,
                                found: maxfoindx,
                                found_me: foundupx,
                                doer: t.doer || '',
                                opdoer: doers,
                                startDate: t.startDate?.split('T')[0] || '',
                                endDate: t.endDate?.split('T')[0] || '',
                                detail: t?.detail || '',
                                notes: t?.notes || '',
                              })
                            );
                          } else {
                            alert('Bạn không có quyền thực hiện thao tác này!');
                          }
                        }}
                      >
                        <ListItemIcon>
                          <AddBoxIcon fontSize="small" />
                        </ListItemIcon>
                        Sửa công việc
                      </MenuItem>

                      <MenuItem
                        onClick={() => {
                          handleCloseSubMenu();
                          setFeedback(true);
                          setFeedbackcontent(t);
                        }}
                      >
                        <ListItemIcon>
                          <FeedbackIcon fontSize="small" />
                        </ListItemIcon>
                        Nhận xét
                      </MenuItem>

                      {!t.publist && (
                        <MenuItem
                          onClick={() => {
                            handleCloseSubMenu();
                            setFeedbackcontent(t);
                            up_taskset(true);
                          }}
                        >
                          <ListItemIcon>
                            <UnarchiveRoundedIcon fontSize="small" />
                          </ListItemIcon>
                          Đăng công việc
                        </MenuItem>
                      )}

                      <Divider />

                      <MenuItem
                        onClick={() => {
                          if (checkrole?.length || checkrole_doer) {
                            task_deleteclone(t._id);
                          } else {
                            alert('Bạn không có quyền thực hiện thao tác này!');
                          }
                          handleCloseSubMenu();
                        }}
                        sx={{ color: '#b01b1b' }}
                      >
                        <ListItemIcon>
                          <DeleteRoundedIcon sx={{ color: '#b01b1b' }} fontSize="small" />
                        </ListItemIcon>
                        Xóa công việc
                      </MenuItem>
                    </Menu>
                  </Box>
                </Box>
              );
            })
          ) : (
            <p style={{ padding: '13px 16px', fontSize: '14px', background: '#ffe4e4' }}>
              Không có công việc con ...
            </p>
          )}

          {/* Popup sửa công việc con */}
          {u_Taskc_form && (
            <Popup_Form_0
              open={u_Taskc}
              onClose={() => u_Taskcset(false)}
              title="Sửa thông tin công việc"
              fields={u_Taskc_form}
              onSave={update_taskclone_save}
            />
          )}
        </Box>
      )}

      {/* Dialog xem chi tiết CHA */}
      <Dialog fullWidth maxWidth="md" open={detail} onClose={detailClose}>
        <Task_Detail
          projectName={projects?.name || ''}
          taskType={taskType}
          startDate={startDate}
          endDate={endDate}
          checkerName={checkerName}
          data={data}
        />
      </Dialog>

      {/* Dialog xem chi tiết SUBTASK */}
      <Dialog fullWidth maxWidth="md" open={openDetailSubTask} onClose={detailClosesb}>
        {selectedSubTask && (
          <Task_Detailsb
            projectName={projects?.name || ''}
            taskType={types}
            data={selectedSubTask}
            linkdrive={data?.linkDrive}
            taskCategory={types}
            users={userss}
          />
        )}
      </Dialog>

      {/* Backdrop Loading */}
      <Backdrop sx={{ color: '#fff', zIndex: 9999 }} open={isLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* Dialog xác nhận gửi tin nhắn */}
      <Dialog open={openSendDialog} onClose={handleCloseSendDialog} maxWidth="md" fullWidth>
        <Box
          className="Title_Popup"
          sx={{ p: 2, borderBottom: 'thin solid var(--background_1)' }}
        >
          Nội dung gửi tin nhắn
        </Box>
        <Box
          sx={{
            border: '1px solid #ccc',
            minHeight: '100px',
            p: 2,
            borderRadius: 1,
            whiteSpace: 'pre-wrap',
          }}
        >
          {preparedMessage}
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            alignItems: 'center',
            p: '8px 16px',
          }}
        >
          <Button onClick={handleCloseSendDialog} variant="outlined">
            Hủy
          </Button>
          <Button
            onClick={() => handleConfirmSend(preparedMessage)}
            variant="contained"
            color="primary"
          >
            Gửi thông báo
          </Button>
        </Box>
      </Dialog>

      {/* Drawer hiển thị danh sách nhận xét */}
      <Drawer anchor="right" open={Feedback} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 700, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div
            style={{
              padding: '10px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'white',
              borderBottom: 'thin solid var(--border)',
            }}
          >
            <div>
              <p className="text_3">Thông tin nhận xét</p>
            </div>
            <div>
              {checkrole?.length > 0 && (
                <Tooltip title="Nhận xét" onClick={() => c_feedbackset(true)}>
                  <IconButton size="small">
                    <FeedbackIcon sx={{ fontSize: 24 }} />
                  </IconButton>
                </Tooltip>
              )}
            </div>
          </div>
          <div style={{ flex: 1, background: 'var(--background)', overflowY: 'auto' }}>
            {Feedbackcontent && Feedbackcontent?.feedback?.length ? (
              Feedbackcontent.feedback.map((fb, index) => {
                const fbUser = getFtoF(fb.createBy, userss, '_id')[0] || {};
                const isOwner = fbUser._id === fb.createBy;
                return (
                  <div key={index} style={{ padding: 16 }}>
                    <div
                      style={{
                        display: 'flex',
                        gap: 16,
                        alignItems: 'start',
                        borderBottom: '2px solid var(--border)',
                        paddingBottom: 12,
                      }}
                    >
                      <div style={{ height: 40, width: 40 }}>
                        <Avatar src={fbUser?.Avt || ''} />
                      </div>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p className="text_4">{fb.title}</p>
                        <p className="text_4_m">{fb.content}</p>
                        <p
                          className="text_4_m"
                          style={{ fontSize: 13, fontWeight: 500, color: '#878787' }}
                        >
                          <strong style={{ color: 'var(--main)' }}>{fbUser?.Name}</strong> -{' '}
                          {convertTime(fb.createdAt)}
                        </p>
                      </div>
                      {isOwner && (
                        <div>
                          <Tooltip title="Thêm" onClick={(event) => handleMenuOpen(event, fb)}>
                            <IconButton size="small">
                              <MoreVertIcon sx={{ fontSize: 24 }} />
                            </IconButton>
                          </Tooltip>
                          <Menu
                            anchorEl={menuAnchor}
                            open={Boolean(menuAnchor)}
                            onClose={handleMenuClose}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                          >
                            <MenuItem
                              onClick={() => {
                                u_feedbackset(true);
                                handleMenuClose();
                              }}
                            >
                              <p>Sửa nhận xét</p>
                            </MenuItem>
                            <MenuItem
                              onClick={() => {
                                feedback_d();
                                handleMenuClose();
                              }}
                            >
                              <p>Xóa nhận xét</p>
                            </MenuItem>
                          </Menu>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 8,
                  padding: 16,
                }}
              >
                <p className="text_3_m">Không có nhận xét nào!</p>
                {checkrole?.length > 0 && (
                  <button
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      background: 'var(--main)',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                    onClick={() => c_feedbackset(true)}
                  >
                    <FeedbackIcon sx={{ fontSize: 16 }} />
                    Nhận xét
                  </button>
                )}
              </div>
            )}
          </div>
        </Box>
      </Drawer>

      {/* Popup Form Nhận xét (Tạo) */}
      <Popup_Form_0
        open={c_feedback}
        onClose={() => c_feedbackset(false)}
        title="Viết nhận xét"
        fields={feedback_c}
        onSave={feedback_back}
      />

      {/* Popup Form Nhận xét (Sửa) */}
      <Popup_Form_0
        open={u_feedback}
        onClose={() => u_feedbackset(false)}
        title="Sửa nhận xét"
        fields={feedback_up}
        onSave={feedback_u}
      />

      {/* Popup Form Đăng công việc */}
      <Popup_Form_0
        open={up_task}
        onClose={() => up_taskset(false)}
        title="Đăng tải công việc"
        fields={up_task_f}
        onSave={up_task_h}
      />

      {/* Popup Duyệt công việc Con (Checker) */}
      <Checkdone
        datauser={userss}
        id={data?._id}
        open={checkdone_clonepopup}
        onClose={() => setcheckdone_clonepopup(false)}
        data={subFS}
        loading={setIsLoading}
      />

      {/* Hiển thị chi tiết jobMore */}
      <Detail datauser={userss} open={detail_more} onClose={() => setdetail_more(false)} data={jobmore} me={user} />

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        message="Thao tác thành công"
      />
    </>
  );
}

/* 
 * Component DANH SÁCH CÔNG VIỆC (có phân trang)
 */
export default function Task_Read_List({
  student = [],
  type = [],
  dataType = [],
  dataProject = [],
  token = '',
  user = '',
  project = [],
  users = [],
  dataFound = [],
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Phân trang
  const indexOfLastStudent = (page + 1) * rowsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - rowsPerPage;
  // Mặc định đảo ngược mảng => map
  const currentStudents = [...student].reverse().slice(indexOfFirstStudent, indexOfLastStudent);

  return (
    <Box sx={{ width: '100%' }}>
      {currentStudents.map((item, index) => (
        <UI_Student_List
          key={index}
          userss={users}
          data={item}
          types={type}
          dataType={dataType}
          project={project}
          dataProject={dataProject}
          token={token}
          user={user}
          dataFound={dataFound}
        />
      ))}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          py: 1,
          borderTop: 'thin solid var(--border)',
        }}
      >
        <TablePagination
          component="div"
          count={student.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Box>
    </Box>
  );
}

/* 
 * Hàm tạo Form sửa công việc con 
 */
export function Update_taskclone({
  name = '',
  type = '',
  optype = [],
  doer = '',
  opdoer = [],
  startDate = '',
  endDate = '',
  detail = '',
  notes = '',
  found = [],
  found_me = [],
}) {
  return [
    {
      type: 'input',
      name: 'name',
      label: 'Tên công việc',
      defaultValue: name,
      required: true,
    },
    {
      type: 'select',
      name: 'taskCategory',
      label: 'Loại công việc',
      required: true,
      defaultValue: type,
      options: optype,
    },
    {
      type: 'select',
      name: 'doer',
      label: 'Người thực hiện',
      required: true,
      defaultValue: doer,
      options: opdoer,
    },
    {
      type: 'multi-select',
      name: 'hobbies',
      label: 'Nền tảng',
      options: found,
      defaultValue: found_me,
    },
    {
      type: 'date',
      name: 'startDate',
      label: 'Thời gian bắt đầu',
      defaultValue: startDate,
      required: true,
    },
    {
      type: 'date',
      name: 'endDate',
      label: 'Thời gian kết thúc',
      defaultValue: endDate,
      required: true,
    },
    {
      type: 'textarea',
      name: 'detail',
      label: 'Chi tiết công việc',
      defaultValue: detail,
      required: true,
    },
    {
      type: 'textarea',
      name: 'notes',
      defaultValue: notes,
      label: 'Ghi chú',
    },
  ];
}
