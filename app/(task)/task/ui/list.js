'use client';

import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import IconButton from '@mui/material/IconButton';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import BorderColorRoundedIcon from '@mui/icons-material/BorderColorRounded';
import Divider from '@mui/material/Divider';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import LibraryAddCheckRoundedIcon from '@mui/icons-material/LibraryAddCheckRounded';
import TablePagination from '@mui/material/TablePagination';
import Dialog from '@mui/material/Dialog';
import Popup_Form_0 from '@/utils/form_0';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import Link from 'next/link';
import AddBoxIcon from '@mui/icons-material/AddBox';
import { getFtoF, getUserByProject, formatDateToDDMMYYYY } from '@/function';
import EmailIcon from '@mui/icons-material/Email';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import Button from '@mui/material/Button';
import fetchApi from '@/utils/fetchApi';
import { renderIcon } from '@/function/client';
import { useRouter } from 'next/navigation';
import { Re_Task_Read_One, Re_Task_Read_User } from '@/data/getdata';
import Snackbar from '@mui/material/Snackbar';
import FeedbackIcon from '@mui/icons-material/Feedback';
import Badge from '@mui/material/Badge';
import Drawer from '@mui/material/Drawer';
import { Avatar } from '@mui/material';
import mongoose from "mongoose";
// HÀM RÚT GỌN TÊN
function abbreviateName(fullName) {
  if (!fullName) return 'N/A';
  const nameParts = fullName.trim().split(/\s+/);
  const lastName = nameParts.pop();
  const initials = nameParts.map((part) => part[0].toUpperCase()).join('.');
  return `${initials}.${lastName}`;
}

// GIAO DIỆN CHI TIẾT CÔNG VIỆC CHA
export function Task_Detail({
  data,
  projectName,
  taskType,
  startDate,
  endDate,
  checkerName,
}) {

  return (
    <>
      <Box className="Title_Popup" sx={{ p: 2, borderBottom: 'thin solid var(--background_1)' }}>
        Công việc thuộc dự án {projectName}
      </Box>
      <Box sx={{ p: 2, bgcolor: 'var(--background)', pt: 1, maxHeight: '80vh' }}>
        <div style={{ flex: 1 }}>
          <p className="Title_Popup" style={{ padding: '4px 0 12px 0' }}>
            Thông tin
          </p>
          <div
            style={{
              display: 'flex',
              gap: 8,
              flexDirection: 'column',
              padding: 12,
              border: 'thin solid var(--background_1)',
              borderRadius: 3,
              background: 'white',
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Công việc:
              </p>{' '}
              {data.name}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Loại công việc:
              </p>{' '}
              {taskType}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Thời gian thực hiện:{' '}
              </p>
              {startDate === endDate ? startDate : `${startDate} - ${endDate}`}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Trạng thái hoàn thành:
              </p>
              {data.doerDone ? 'Hoàn thành' : 'Chưa hoàn thành'}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Trạng thái kiểm duyệt:
              </p>
              {data.checkerDone ? 'Đã duyệt' : 'Chưa duyệt'}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Người kiểm duyệt:
              </p>{' '}
              {checkerName}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Ghi chú:
              </p>{' '}
              {data.notes}
            </div>
          </div>
        </div>
        <p className="Title_Popup" style={{ padding: '12px 0 12px 0' }}>
          Chi tiết công việc
        </p>
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexDirection: 'column',
            padding: 12,
            border: 'thin solid var(--background_1)',
            borderRadius: 3,
            background: 'white',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="text_3" style={{ fontWeight: 500 }}>
              Chi tiết công việc:
              <div
                style={{
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                  width: '100%',
                  overflowWrap: 'break-word',
                  padding: '10px',
                  lineHeight: '1.5',
                }}
              >
                {data.detail}
              </div>
            </div>
          </div>
        </div>
        <p className="Title_Popup" style={{ margin: '12px 0 12px 0' }}>
          Tài nguyên
        </p>
        <Link
          href={`https://drive.google.com/drive/folders/${data.linkDrive}`}
          target="_blank"
          sx={{ mb: 12 }}
        >
          <div
            style={{
              display: 'flex',
              gap: 8,
              padding: 12,
              border: 'thin solid var(--background_1)',
              borderRadius: 3,
              background: 'white',
              width: 'calc(100% - 24px)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 0.5,
              }}
            >
              <img
                src="https://assets.minimals.cc/public/assets/icons/apps/ic-app-drive.svg"
                alt="drive-icon"
                loading="lazy"
              />
              <Box>
                {projectName} - {data.name}
              </Box>
            </Box>
          </div>
        </Link>
      </Box>
    </>
  );
}

// GIAO DIỆN CHI TIẾT CÔNG VIỆC SUBTASK
export function Task_Detailsb({ data, projectName, linkdrive }) {
  return (
    <>
      <Box className="Title_Popup" sx={{ p: 2, borderBottom: 'thin solid var(--background_1)' }}>
        Công việc thuộc dự án {projectName}
      </Box>
      <Box sx={{ p: 2, bgcolor: 'var(--background)', pt: 1, maxHeight: '80vh' }}>
        <div style={{ flex: 1 }}>
          <p className="Title_Popup" style={{ padding: '4px 0 12px 0' }}>
            Thông tin
          </p>
          <div
            style={{
              display: 'flex',
              gap: 8,
              flexDirection: 'column',
              padding: 12,
              border: 'thin solid var(--background_1)',
              borderRadius: 3,
              background: 'white',
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Công việc:
              </p>{' '}
              {data.name}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Loại công việc:
              </p>{' '}
              {data.taskCategory.name}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Thời gian thực hiện:{' '}
              </p>
              {data.startDate === data.endDate
                ? data.startDate
                : `${data.startDate} - ${data.endDate}`}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Trạng thái hoàn thành:
              </p>
              {data.doerDone ? 'Hoàn thành' : 'Chưa hoàn thành'}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Ghi chú:
              </p>{' '}
              {data.notes}
            </div>
          </div>
        </div>
        <p className="Title_Popup" style={{ padding: '12px 0 12px 0' }}>
          Chi tiết công việc
        </p>
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexDirection: 'column',
            padding: 12,
            border: 'thin solid var(--background_1)',
            borderRadius: 3,
            background: 'white',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="text_3" style={{ fontWeight: 500 }}>
              Chi tiết công việc:
              <div
                style={{
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                  width: '100%',
                  overflowWrap: 'break-word',
                  padding: '10px',
                  lineHeight: '1.5',
                }}
              >
                {data.detail}
              </div>
            </div>
          </div>
        </div>
        <p className="Title_Popup" style={{ margin: '12px 0 12px 0' }}>
          Tài nguyên
        </p>
        <Link
          href={`https://drive.google.com/drive/folders/${linkdrive}`}
          target="_blank"
          sx={{ mb: 12 }}
        >
          <div
            style={{
              display: 'flex',
              gap: 8,
              padding: 12,
              border: 'thin solid var(--background_1)',
              borderRadius: 3,
              background: 'white',
              width: 'calc(100% - 24px)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 0.5,
              }}
            >
              <img
                src="https://assets.minimals.cc/public/assets/icons/apps/ic-app-drive.svg"
                alt="drive-icon"
                loading="lazy"
              />
              <Box>
                {projectName} - {data.name}
              </Box>
            </Box>
          </div>
        </Link>
      </Box>
    </>
  );
}


function UI_Student_List({ data, types, dataType, userss, token, project, dataFound, user }) {
  if (!data) return
  let checkrole = data.project?._id
    ? getFtoF(data.project._id, project, '_id')[0]?.leader?.filter(t => t == user)
    : getFtoF(data.project, project, '_id')[0]?.leader?.filter(t => t == user);

  let checkrole_doer = user == data.doer._id
  const router = useRouter();

  // Trạng thái chung cho Dialog form
  const [c_feedback, c_feedbackset] = useState(false)
  const [u_feedback, u_feedbackset] = useState(false)
  const [u_Task, u_Taskset] = useState(false);    // Mở form sửa Task cha
  const [c_Taskc, c_Taskcset] = useState(false);  // Mở form tạo Task con
  const [u_Taskc, u_Taskcset] = useState(false);  // Mở form sửa Task con
  const [id_sub, setid_sub] = useState('');
  const [u_Taskc_form, u_Taskc_formset] = useState(null);

  // Thêm Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const handleSnackbarClose = () => setSnackbarOpen(false);

  const uniqueTypes = [];

  if (data?.subTask) {
    data.subTask.forEach((sub) => {
      if (Array.isArray(sub.foundation)) {
        sub.foundation.forEach((f) => {
          const t = f.type;
          if (!uniqueTypes.includes(t)) {
            uniqueTypes.push(t);
          }
        });
      }
    });
  }


  let tr = 0,
    al = 0,
    pe = 0;
  if (data?.subTask) {
    data.subTask.forEach((t) => {
      if (t.checkdone) tr++;
      al++;
    });
  }
  if (al === 0) pe = '0%';
  else {
    pe = (tr / al) * 100;
    pe = parseFloat(Number(pe).toFixed(2)) + '%';
  }

  let doerfull;

  for (let i in userss) {
    if (data.doer?._id) {
      if (userss[i]._id === data.doer._id) {
        doerfull = userss[i];
      }
    } else {
      if (userss[i]._id === data.doer) {
        doerfull = userss[i];
      }
    }
  }


  let userInProject = getUserByProject(userss, project, data);

  let startDate =
    data.startDate.split('T')[0].slice(-2) +
    '/' +
    data.startDate.split('T')[0].slice(-5, -3) +
    '/' +
    data.startDate.split('T')[0].slice(0, 4);

  let endDate =
    data.endDate.split('T')[0].slice(-2) +
    '/' +
    data.endDate.split('T')[0].slice(-5, -3) +
    '/' +
    data.endDate.split('T')[0].slice(0, 4);

  // TÌM TÊN PROJECT
  let projects = project;
  projects.forEach((p) => {
    if (data.project._id) {
      if (p._id === data.project._id) projects = p;
    } else {
      if (p._id === data.project) projects = p;
    }
  });

  if (!projects.noti) projects.noti = { id: '546395528005701301', name: '[noti] DM.S4H.Edu.vn' }

  // TÌM TÊN CHECKER
  let users = userss;
  users.forEach((u) => {
    if (u._id === data.checker) {
      users = u.Name;
    }
  });

  // LẤY LOẠI (TYPE) ĐỂ HIỂN THỊ
  let type = types;
  type.forEach((tt) => {
    if (tt._id.toLowerCase() === data.taskCategory.toLowerCase()) {
      type = tt.name;
    }
  });
  if (typeof type === 'object') type = 'Không xác định';
  if (typeof projects.name === 'object') projects.name = 'Không xác định';
  if (typeof users === 'object') users = 'Không xác định';

  // State hiển thị subtask
  const [subTask, setSubTask] = useState(false);
  const openSubTask = () => setSubTask((prev) => !prev);

  // Menu chính (công việc Cha)
  const [anchorEl, setAnchorEl] = useState(null);
  const openMainMenu = Boolean(anchorEl);
  const handleClickMainMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMainMenu = () => {
    setAnchorEl(null);
  };

  const [selectedSubTask, setSelectedSubTask] = useState(null);
  const [anchorElSub, setAnchorElSub] = useState(null);
  const openSubMenu = Boolean(anchorElSub);

  const handleOpenSubMenu = (event, t) => {
    setAnchorElSub(event.currentTarget);
    setSelectedSubTask(t);
  };
  const handleCloseSubMenu = () => {
    setAnchorElSub(null);
    setSelectedSubTask(null);
  };

  const [detail, setDetail] = useState(false);
  const openDetail = () => {
    setAnchorEl(null);
    setDetail(true);
  };
  const detailClose = () => setDetail(false);

  const [openDetailSubTask, setOpenDetailSubTask] = useState(false);
  const handleOpenDetailsb = (subtask) => {
    setSelectedSubTask(subtask);
    setOpenDetailSubTask(true);
    setAnchorElSub(null);
  };
  const detailClosesb = () => setOpenDetailSubTask(false);

  const typess = dataType.map((item) => ({ label: item.name, value: item._id }));
  const foundup = data.foundation.map((item) => ({ label: item.name, value: item._id }));
  const maxfoind = dataFound.map((item) => ({ label: item.name, value: item._id }));

  let doers;
  if (!userInProject) {
    doers = userss.map((item) => ({
      label: item.Name,
      value: item._id,
    }));
  } else {
    doers = userInProject.map((item) => ({
      label: item.Name,
      value: item._id,
    }));
  }

  let typeUpdate = typess.find((e) => e.label === type);

  // Form update công việc Cha
  const fields = [
    {
      type: 'input',
      name: 'name',
      label: 'Tên công việc',
      defaultValue: data.name,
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
      defaultValue: data.doer._id,
      options: doers,
    },
    {
      type: 'date',
      name: 'startDate',
      label: 'Thời gian bắt đầu',
      defaultValue: data.startDate.split('T')[0],
      required: true,
    },
    {
      type: 'date',
      name: 'endDate',
      label: 'Thời gian kết thúc',
      defaultValue: data.endDate.split('T')[0],
      required: true,
    },
    {
      type: 'textarea',
      name: 'detail',
      label: 'Chi tiết công việc',
      defaultValue: data.detail,
      required: true,
    },
    {
      type: 'textarea',
      name: 'notes',
      defaultValue: data.notes,
      label: 'Ghi chú',
    },
  ];

  // Form tạo công việc con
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
      options: dataType.map((item) => ({
        label: item.name,
        value: { id: item._id, name: item.name },
      })),
    },
    {
      type: 'select',
      name: 'doer',
      label: 'Người thực hiện',
      required: true,
      options: doers,
      defaultValue: doerfull._id,
    },
    {
      type: 'multi-select',
      name: 'hobbies',
      label: 'Nền tảng',
      options: maxfoind,
      defaultValue: foundup,
    },
    {
      type: 'date',
      name: 'startDate',
      label: 'Thời gian bắt đầu',
      defaultValue: data.startDate.split('T')[0],
      required: true,
    },
    {
      type: 'date',
      name: 'endDate',
      label: 'Thời gian kết thúc',
      defaultValue: data.endDate.split('T')[0],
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

  // Form nhận xét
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
    }
  ]



  // Loading
  const [isLoading, setIsLoading] = useState(false);
  const [openSendDialog, setOpenSendDialog] = useState(false);
  const [preparedMessage, setPreparedMessage] = useState('');

  // Mở dialog với nội dung soạn sẵn
  const handleOpenSendDialog = (t) => {
    let d = getFtoF(t.doer, userss, '_id');
    setPreparedMessage(
      `[📌 THÔNG TIN CÔNG VIỆC DỰ ÁN ${projects.name} 📌]
• Công việc: ${t.name}
• Thời gian thực hiện: ${t.startDate + ' - ' + t.endDate}
• Người thực hiện: ${d.length ? d[0].Name : t.doer.name}
• Mô tả công việc: ${t.detail}
• Thư mục tài nguyên: https://drive.google.com/drive/folders/${data.linkDrive}
• Link duyệt: https://dm.s4h.edu.vn/task/${t?.subTask ? 'tas_' : 'sub_'}${t._id}`
    );
    setOpenSendDialog(true);
  };

  // Đóng dialog
  const handleCloseSendDialog = () => {
    setOpenSendDialog(false);
  };

  // Khi nhấn "Tiếp tục" => fetch Google Script
  const handleConfirmSend = async (sen) => {

    setIsLoading(true);
    sen = encodeURIComponent(sen);
    let url = `https://script.google.com/macros/s/AKfycbxIzUh_AcHaN87lonxg96Sh7fFK0aTc6ZWOAKnb7OqHlAdv3SE0Qclwz9bgjCEZ33SbuQ/exec?phone=${doerfull?.Phone}&mes=${sen}&group=${projects.noti.id}`;
    try {
      const response = await fetch(url);
      setOpenSendDialog(false);
      if (response.ok) {
        setSnackbarOpen(true);
      } else {
        const errorData = await response.json();
        alert(
          `Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`
        );
      }
    } catch (error) {
      setIsLoading(false);
      setOpenSendDialog(false);
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
  };

  // Sửa công việc Cha
  const handleSave = async (datas) => {
    datas.id = data._id;
    setIsLoading(true);
    try {
      await fetchApi('/task_u', { method: 'POST', body: JSON.stringify(datas) });
      Re_Task_Read_One(datas.id);
      router.refresh();
      setSnackbarOpen(true);
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
      setIsLoading(false);
    }
    setIsLoading(false);
  };

  // Sửa công việc Con
  const update_taskclone_save = async (datax) => {
    datax.taskCategory = {
      id: datax.taskCategory,
      name: getFtoF(datax.taskCategory, dataType, '_id')[0].name,
    };
    datax.id = id_sub;
    datax.doer = {
      id: datax.doer,
      name: getFtoF(datax.doer, userss, '_id')[0].Name,
    };
    datax.foundation = datax.hobbies.map((id) =>
      dataFound.find((item) => item._id === id)
    );
    delete datax.hobbies
    setIsLoading(true);
    try {
      await fetchApi('/task_clone_u', {
        method: 'PUT',
        body: JSON.stringify({ id: data._id, data: datax }),
      });
      setSnackbarOpen(true);
      Re_Task_Read_One(data._id);
      Re_Task_Read_All()
      router.refresh();
    } catch (error) { }
    setIsLoading(false);
  };

  const task_deleteclone = async (subId) => {
    setIsLoading(true);
    try {
      await fetchApi('/task_clone_d', {
        method: 'DELETE',
        body: JSON.stringify({ subId, id: data._id }),
      });
      Re_Task_Read_One(data._id);
      router.refresh();
      setSnackbarOpen(true);
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };

  const task_checkdoneclone_ = async (subId, done) => {
    if (done) {
      alert('Công việc này đã kiểm duyệt');
      setIsLoading(false);
    } else {
      if (checkrole.length) {
        setIsLoading(true);
        try {
          await fetchApi('/check_clone', {
            method: 'POST',
            body: JSON.stringify({ subId, id: data._id }),
          });
          // Thao tác thành công => Mở Snackbar
          setSnackbarOpen(true);

          Re_Task_Read_One(data._id);
          router.refresh();
        } catch (error) {
          console.log(error);
        }
        setIsLoading(false);
      } else {
        alert('Bạn không có quyền thực hiện thao tác này!');
      }
    }
  };

  // Check done (người dùng)
  const task_checkdoneclone = async (subId, done) => {
    setIsLoading(true);
    if (done) {
      alert('Công việc này đã hoàn thành');
      setIsLoading(false);
    } else {
      if (checkrole_doer) {
        try {
          await fetchApi('/done_clone', {
            method: 'POST',
            body: JSON.stringify({ subId, id: data._id }),
          });
          // Thao tác thành công => Mở Snackbar
          setSnackbarOpen(true);

          Re_Task_Read_One(data._id);
          router.refresh();
        } catch (error) {
          console.log(error);
        }
      } else {
        alert('Bạn không phải người thực hiện');
      }
      setIsLoading(false);
    }
  };

  // TẠO CÔNG VIỆC CON
  const handleSave_t = async (datas) => {
    const filteredData = datas.hobbies.map((id) =>
      dataFound.find((item) => item._id === id)
    );
    delete datas.hobbies;
    datas.foundation = filteredData;
    datas.id = data._id;
    datas.doer = {
      id: datas.doer,
      name: getFtoF(datas.doer, userss, '_id')[0].Name,
    };

    setIsLoading(true);
    try {
      const response = await fetch(`/api/task_clone_c`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          taskId: data._id,
          subTask: datas,
          source: 1,
        }),
      });
      setIsLoading(false);
      if (response.ok) {
        Re_Task_Read_One(data._id);
        router.refresh();
        setSnackbarOpen(true);
      } else {
        const errorData = await response.json();
        alert(
          `Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`
        );
      }
    } catch (error) { console.log(`Đã xảy ra lỗi: ${error.message}`) }
    setIsLoading(false);
  };

  // Gửi nhận xét
  const feedback_back = async (datas) => {
    setIsLoading(true);
    if (datas.senZalo == 1) {
      let mes = `[📌 NHẬN XÉT CÔNG VIỆC 📌]
  • Công việc: ${Feedbackcontent.name}
  • Thời gian thực hiện: ${Feedbackcontent.startDate + ' - ' + Feedbackcontent.endDate}
  • Người thực hiện: ${doerfull?.Name}
  • Mô tả công việc: ${Feedbackcontent.detail}
  • Tiêu đề nhận xét: ${datas.title}
  • Nội dung nhận xét: ${datas.content}
  • Người nhận xét: ${getFtoF(user, userss, '_id')[0].Name}`
      mes = encodeURIComponent(mes);
      let url = `https://script.google.com/macros/s/AKfycbzT8Xv5_cFtyLZpYyu6czfMq9k_ej5dI4dWfvnOhwPuBLJNzLsIQ4AXK6-BPtZWx3SI/exec?mes=${mes}&phone=${doerfull.Phone}`;
      try {
        const response = await fetch(url);
        if (response.ok) { }
        else {
          const errorData = await response.json();
          alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
        }
      } catch (error) { alert(`Đã xảy ra lỗi: ${error.message}`); }
    }
    const ID = new mongoose.Types.ObjectId();
    delete datas.senZalo
    datas.createBy = user
    datas.createdAt = new Date().toISOString()
    datas._id = ID.toString()

    try {
      let response = await fetch(`/api/feedback`, {
        method: 'POST',
        body: JSON.stringify({
          subId: Feedbackcontent._id, feedback: datas
        }),
      });
      if (response.ok) {
        Re_Task_Read_One(data._id);
        router.refresh();
        setSnackbarOpen(true);
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) { console.log(`Đã xảy ra lỗi: ${error.message}`) }
    setIsLoading(false);
    if (Feedbackcontent) {
      setFeedbackcontent(prev => ({
        ...prev,
        feedback: prev.feedback ? [...prev.feedback, datas] : [datas]
      }));
    }
  }


  // CHECKER DONE
  const checkerDone = async () => {
    if (checkrole.length) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://todo.tr1nh.net/api/task/${data._id}/checker-done`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (response.ok) {
          if (projects.noti.a) {
            if (projects.noti.a == '1') {
              let mes = `[📌 THÔNG TIN CÔNG VIỆC DỰ ÁN ${projects.name} 📌]
  • Công việc: ${data.name}
  • Thời gian thực hiện: ${startDate + ' - ' + endDate}
  • Người thực hiện: ${doerfull?.Name}
  • Mô tả công việc: ${data.detail}
  • Thư mục tài nguyên: https://drive.google.com/drive/folders/${data.linkDrive}
  • Trạng thái: Đã duyệt`
              mes = encodeURIComponent(mes);

              let url = `https://script.google.com/macros/s/AKfycby1yTqyH2vhH281z51caf8WciPPFxxPd_34LE6ZOe2M-UYWEILy7q3-O3lH7zhYnTBmPA/exec?mes=${mes}&group=${projects.noti.id}`;
              try {
                const response = await fetch(url);
                if (response.ok) { }
                else {
                  const errorData = await response.json();
                  alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
                }
              } catch (error) { alert(`Đã xảy ra lỗi: ${error.message}`); }
            }
          }

          Re_Task_Read_One(data._id);
          router.refresh();
          setSnackbarOpen(true);
        } else {
          setIsLoading(false);
          alert(`Đã xảy ra lỗi`);
        }
      } catch (error) { alert(`Đã xảy ra lỗi: ${error.message}`) }
      setIsLoading(false);
    } else {
      alert('Bạn không có quyền thực hiện hành động này!')
    }
  };

  // XÓA CÔNG VIỆC CHA
  const deleteTask = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`https://todo.tr1nh.net/api/task/${data._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      setIsLoading(false);
      if (response.ok) {
        setSnackbarOpen(true);
        Re_Task_Read_User();
        router.refresh();
      } else {
        const errorData = await response.json();
        alert(
          `Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`
        );
      }
    } catch (error) {
      setIsLoading(false);
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
  };

  const [Feedback, setFeedback] = useState(false);
  const [Feedbackcontent, setFeedbackcontent] = useState({})

  const toggleDrawer = (newOpen) => () => {
    setFeedback(newOpen);
  };
  const [menuAnchor, setMenuAnchor] = React.useState(null);

  const handleMenuOpen = (event, t) => {
    setMenuAnchor(event.currentTarget);
    setSelectedFeedback(t);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const [selectedFeedback, setSelectedFeedback] = useState({ title: '1', content: '2' });
  const feedback_up = [
    {
      type: 'input',
      name: 'title',
      label: 'Tiêu đề',
      required: true,
      defaultValue: selectedFeedback.title
    },
    {
      type: 'textarea',
      name: 'content',
      label: 'Nội dung nhận xét',
      required: true,
      defaultValue: selectedFeedback.content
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
    }
  ]

  const feedback_d = async () => {
    let id = selectedFeedback._id
    setIsLoading(true);

    try {
      const response = await fetch(`/api/feedback_d`, {
        method: 'DELETE',
        body: JSON.stringify({ id }),
      });
      if (response.ok) {
        setSnackbarOpen(true);
        Re_Task_Read_One(data._id)
        router.refresh();
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
    setFeedbackcontent(prev => ({
      ...prev,
      feedback: prev.feedback ? prev.feedback.filter(item => item._id !== id) : []
    }));
  }

  const feedback_u = async (datas) => {
    setIsLoading(true);
    if (datas.senZalo == 1) {
      let mes = `[📌 NHẬN XÉT CÔNG VIỆC 📌]
  • Công việc: ${Feedbackcontent.name}
  • Thời gian thực hiện: ${Feedbackcontent.startDate + ' - ' + Feedbackcontent.endDate}
  • Người thực hiện: ${doerfull?.Name}
  • Mô tả công việc: ${Feedbackcontent.detail}
  • Tiêu đề nhận xét: ${datas.title}
  • Nội dung nhận xét: ${datas.content}
  • Người nhận xét: ${getFtoF(user, userss, '_id')[0].Name}`
      mes = encodeURIComponent(mes);
      let url = `https://script.google.com/macros/s/AKfycbzT8Xv5_cFtyLZpYyu6czfMq9k_ej5dI4dWfvnOhwPuBLJNzLsIQ4AXK6-BPtZWx3SI/exec?mes=${mes}&phone=${doerfull.Phone}`;
      try {
        const response = await fetch(url);
        if (response.ok) { }
        else {
          const errorData = await response.json();
          alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
        }
      } catch (error) { alert(`Đã xảy ra lỗi: ${error.message}`); }
    }
    delete datas.senZalo
    datas.createBy = user
    datas.createdAt = new Date().toISOString()
  
    try {
      const response = await fetch(`/api/feedback_u`, {
        method: 'PUT',
        body: JSON.stringify({ id: selectedFeedback._id, data: datas }),
      });
      if (response.ok) {
        setSnackbarOpen(true);
        Re_Task_Read_One(data._id)
        router.refresh();
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
    setIsLoading(false);
    setFeedbackcontent(prev => ({
      ...prev,
      feedback: prev.feedback
        ? prev.feedback.map(item => item._id === selectedFeedback._id ? { ...item, ...datas } : item) // Update only the matching item
        : []
    }));

  }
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
              {projects.name.length > 15 ? `${projects.name.slice(0, 15)}...` : projects.name}
            </p>
          </Box>

          <Box
            sx={{ flex: '1.6', display: 'flex', alignItems: 'center', color: 'var(--text)' }}
          >
            <p style={{ fontSize: 14 }}>
              {data.name.length > 45 ? `${data.name.slice(0, 45)}...` : data.name}
            </p>
          </Box>

          <Box
            sx={{ flex: '1', display: 'flex', alignItems: 'center', color: 'var(--text)' }}
          >
            <p style={{ fontSize: 14 }}>{startDate + ' - ' + endDate}</p>
          </Box>

          <Box
            sx={{ flex: '.6', display: 'flex', alignItems: 'center', color: 'var(--text)' }}
          >
            <p style={{ fontSize: 14 }}>{type}</p>
          </Box>

          <Box
            sx={{ flex: '.6', display: 'flex', alignItems: 'center', color: 'var(--text)' }}
          >
            <p style={{ fontSize: 14 }}>{abbreviateName(doerfull?.Name)}</p>
          </Box>

          <Box
            sx={{ flex: '.6', display: 'flex', alignItems: 'center', color: 'var(--text)' }}
          >
            <p style={{ fontSize: 14 }}> {pe}</p>
          </Box>

          <Box
            sx={{ flex: '.6', display: 'flex', alignItems: 'center', color: 'var(--text)' }}
          >
            <p style={{ fontSize: 14 }}>{abbreviateName(users)}</p>
          </Box>
          <Box
            sx={{
              flex: '.6',
              display: 'flex',
              alignItems: 'center',
              color: 'var(--text)',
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
            color: 'var(--text)',
            justifyContent: 'center',
            fontWeight: '500',
            pr: 1,
          }}
        >
          <Box sx={{ flex: 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tooltip title="Được duyệt" onClick={() => checkerDone()}>
              <IconButton size="small" sx={{ p: 0.8 }}>
                <LibraryAddCheckRoundedIcon
                  fontSize="small"
                  sx={{ color: data.checkerDone ? 'green' : 'unset' }}
                />
              </IconButton>
            </Tooltip>
            <Tooltip title="Drive">
              <Link href={`https://drive.google.com/drive/folders/${data.linkDrive}`} target="_blank">
                <IconButton size="small" sx={{ p: 0.8 }}>
                  <FolderRoundedIcon fontSize="small" />
                </IconButton>
              </Link>
            </Tooltip>
            <Tooltip title="Gửi thông báo" onClick={() => handleOpenSendDialog(data)}>
              <IconButton size="small" sx={{ p: 0.8 }}>
                <EmailIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          <div style={{ flex: 0.3, display: 'flex', justifyContent: 'center' }}>
            <Tooltip sx={{ p: 0.5 }} title="Hành động">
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
            {/* Xem chi tiết */}
            <MenuItem onClick={openDetail}>
              <ListItemIcon>
                <InfoRoundedIcon fontSize="small" />
              </ListItemIcon>
              Xem chi tiết
            </MenuItem>

            {/* Sửa công việc */}
            <MenuItem
              sx={{ width: '100%' }}
              onClick={() => {
                if (checkrole_doer || checkrole.length) {
                  handleCloseMainMenu();
                  u_Taskset(true);
                } else { alert('Bạn không có quyền thực hiện thao tác này!') }
              }}
            >
              <ListItemIcon>
                <BorderColorRoundedIcon fontSize="small" />
              </ListItemIcon>
              Sửa công việc
            </MenuItem>

            <MenuItem
              sx={{ width: '100%' }}
              onClick={() => {
                if (checkrole_doer || checkrole.length) {
                  handleCloseMainMenu();
                  c_Taskcset(true);
                }
                else { alert('Bạn không có quyền thực hiện thao tác này!') }
              }}
            >
              <ListItemIcon>
                <AddBoxIcon fontSize="small" />
              </ListItemIcon>
              Tạo công việc con
            </MenuItem>


            <Divider />

            {/* Xóa */}
            <MenuItem onClick={e => {
              if (checkrole_doer || checkrole.length) { deleteTask() }
              else { alert('Bạn không có quyền thực hiện thao tác này!') }
            }} sx={{ color: '#b01b1b' }}>
              <ListItemIcon>
                <DeleteRoundedIcon sx={{ color: '#b01b1b' }} fontSize="small" />
              </ListItemIcon>
              Xóa công việc
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      <Popup_Form_0
        open={u_Task}
        onClose={() => u_Taskset(false)}
        title="Sửa thông tin công việc"
        fields={fields}
        onSave={handleSave}
      />
      <Popup_Form_0
        open={c_Taskc}
        onClose={() => c_Taskcset(false)}
        title="Tạo công việc con"
        fields={create_t}
        onSave={handleSave_t}
      />

      {/* SUBTASK */}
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
          {data.subTask && data.subTask.length > 0 ? (
            data.subTask.map((t, idx) => {
              let icon = [
                ...(new Set(t.foundation?.map((item) => item.type) || [])),
              ];
              let foundupx;
              if (t.foundation) {
                foundupx = t.foundation.map((item) => ({
                  label: item.name,
                  value: item._id,
                }));
              }
              let maxfoindx = dataFound.map((item) => ({
                label: item.name,
                value: item._id,
              }));
              return (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderColor: 'var(--background_1)',
                    textDecoration: 'none',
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
                    <Box
                      sx={{
                        flex: '1.8',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                      }}
                    >
                      <p style={{ fontSize: 14 }}>
                        {t.name.length > 50 ? `${t.name.slice(0, 50)}...` : t.name}
                      </p>
                    </Box>
                    <Box
                      sx={{
                        flex: '.85',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                      }}
                    >
                      <p style={{ fontSize: 14 }}>
                        {formatDateToDDMMYYYY(t.startDate) +
                          ' - ' +
                          formatDateToDDMMYYYY(t.endDate)}
                      </p>
                    </Box>
                    <Box
                      sx={{
                        flex: '.5',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                      }}
                    >
                      <p style={{ fontSize: 14 }}>{t.taskCategory.name}</p>
                    </Box>
                    <Box
                      sx={{
                        flex: '.5',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                      }}
                    >
                      <p style={{ fontSize: 14 }}>{abbreviateName(t.doer.name)}</p>
                    </Box>
                    <Box
                      sx={{
                        flex: '.5',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                      }}
                    >
                      <p style={{ fontSize: 14 }}>
                        {t.checkdone ? 'Đã hoàn thành' : 'Chưa hoàn thành'}
                      </p>
                    </Box>
                    <Box
                      sx={{
                        flex: '.5',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                      }}
                    >
                      <p style={{ fontSize: 14 }}>{abbreviateName(users)}</p>
                    </Box>
                    <Box
                      sx={{
                        flex: '.5',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--text)',
                        justifyContent: 'center',
                        gap: 1,
                      }}
                    >
                      {icon.length > 0 ? (
                        icon.map((type, index) => renderIcon(type, index))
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
                      color: 'var(--text)',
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
                        color: 'var(--text)',
                        justifyContent: 'center',
                      }}
                    >
                      {checkrole_doer &&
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
                        </Tooltip>}
                      {!checkrole.length ? null :
                        <Tooltip title="Duyệt công việc">
                          <IconButton
                            size="small"
                            onClick={() => task_checkdoneclone_(t._id, t.checkdone)}
                          >

                            <LibraryAddCheckRoundedIcon
                              fontSize="small"
                              sx={{ color: t.checkdone ? 'green' : 'unset' }}
                            />

                          </IconButton>
                        </Tooltip>}
                      <Tooltip title="Gửi thông báo">
                        <IconButton size="small" onClick={() => handleOpenSendDialog(t)}>
                          <EmailIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Nhận xét" onClick={() => {
                        setFeedback(true)
                        setFeedbackcontent(t)
                      }}>
                        <IconButton size="small">
                          <Badge badgeContent={t.feedback ? t.feedback.length : 0} color="primary">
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
                        sx={{ width: '100%' }}
                        onClick={() => {
                          if (checkrole.length || checkrole_doer) {
                            handleCloseSubMenu()
                            u_Taskcset(true);
                            setid_sub(t._id);
                            u_Taskc_formset(
                              Update_taskclone({
                                id: t._id,
                                name: t.name,
                                type: t.taskCategory.id,
                                optype: typess,
                                found: maxfoindx,
                                found_me: foundupx,
                                doer: t.doer.id,
                                opdoer: doers,
                                startDate: t.startDate,
                                endDate: t.endDate,
                                detail: t.detail,
                                notes: t.notes,
                              })
                            );

                          } else { alert('Bạn không có quyền thực hiện thao tác này!') }
                        }
                        }
                      >
                        <ListItemIcon>
                          <AddBoxIcon fontSize="small" />
                        </ListItemIcon>
                        Sửa công việc
                      </MenuItem>
                      <MenuItem
                        sx={{ width: '100%' }}
                        onClick={() => {
                          handleCloseSubMenu();
                          setFeedback(true)
                          setFeedbackcontent(t)
                        }}
                      >
                        <ListItemIcon>
                          <FeedbackIcon fontSize="small" />
                        </ListItemIcon>
                        Nhận xét
                      </MenuItem>
                      <Divider />
                      <MenuItem onClick={() => {
                        if (checkrole.length || checkrole_doer) {
                          task_deleteclone(t._id)
                        } else { alert('Bạn không có quyền thực hiện thao tác này!') }
                      }} sx={{ color: '#b01b1b' }}>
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
          {u_Taskc_form ? (
            <Popup_Form_0
              open={u_Taskc}
              onClose={() => u_Taskcset(false)}
              title="Sửa thông tin công việc"
              fields={u_Taskc_form}
              onSave={update_taskclone_save} />
          ) : null}
        </Box >
      )
      }

      {/* Dialog xem chi tiết CHA */}
      <Dialog fullWidth maxWidth={'md'} open={detail} onClose={detailClose}>
        <Task_Detail
          projectName={projects.name}
          taskType={type}
          startDate={startDate}
          endDate={endDate}
          checkerName={users}
          data={data}
        />
      </Dialog>

      {/* Dialog xem chi tiết subtask (mới) */}
      <Dialog fullWidth maxWidth={'md'} open={openDetailSubTask} onClose={detailClosesb}>
        {selectedSubTask && (
          <Task_Detailsb
            projectName={projects.name}
            taskType={types}
            data={selectedSubTask}
            linkdrive={data.linkDrive}
          />
        )}
      </Dialog>

      {/* BACKDROP LOADING */}
      <Backdrop sx={{ color: '#fff', zIndex: 9999 }} open={isLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* DIALOG XÁC NHẬN GỬI TIN NHẮN */}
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
          <Button onClick={() => handleConfirmSend(preparedMessage)} variant="contained" color="primary">
            Gửi thông báo
          </Button>
        </Box>
      </Dialog>

      {/* Phần hiển thị nhận xét */}
      <Drawer anchor="right" open={Feedback} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 700, display: 'flex', flexDirection: 'column', height: '100%' }} role="presentation" >
          <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', borderBottom: 'thin solid var(--border)' }}>
            <div>
              <p className='text_3'>Thông tin nhận xét</p>
            </div>
            <div>
              {checkrole.length ?
                <>
                  <Tooltip title="Nhận xét" onClick={() => { c_feedbackset(true) }}>
                    <IconButton size="small">
                      <FeedbackIcon sx={{ fontSize: 24 }} />
                    </IconButton>
                  </Tooltip>
                </>
                : null}
            </div>
          </div>
          <div style={{ flex: 1, background: 'var(--background)' }}>
            {Feedbackcontent &&
              <div style={{ height: '100%', height: '100%', overflow: 'hidden', overflowY: 'auto' }}>{Feedbackcontent.feedback && Feedbackcontent.feedback.length != 0 ?
                <>
                  {Feedbackcontent.feedback.map((t, index) => {
                    let u = getFtoF(t.createBy, userss, '_id')[0]
                    let m = u._id == t.createBy
                    return (
                      <div key={index} style={{ padding: 16 }}>
                        <div style={{ display: 'flex', gap: 16, alignItems: 'start', borderBottom: '2px solid var(--border)', paddingBottom: 12 }}>
                          <div style={{ height: 40, width: 40 }}>
                            <Avatar src={u.Avt ? u.Avt : null} />
                          </div>
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p className='text_4'>{t.title}</p>
                            <p className='text_4_m'>{t.content}</p>
                            <p className='text_4_m' style={{ fontSize: 13, fontWeight: 500, color: '#878787' }}><strong style={{ color: 'var(--main)' }}>{u.Name}</strong> - {convertTime(t.createdAt)}</p>
                          </div>
                          {m &&
                            <div style={{ justifySelf: 'end' }}>
                              <Tooltip title="Thêm" onClick={(event) => handleMenuOpen(event, t)}>
                                <IconButton size="small">
                                  <MoreVertIcon sx={{ fontSize: 24 }} />
                                </IconButton>
                              </Tooltip>
                              <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose} anchorOrigin={{
                                vertical: "bottom", horizontal: "left",
                              }} transformOrigin={{ vertical: "top", horizontal: "left", }}>
                                <MenuItem onClick={() => {
                                  u_feedbackset(true);
                                  handleMenuClose();
                                }} >
                                  <p>Sửa nhận xét</p>
                                </MenuItem>
                                <MenuItem onClick={() => {
                                  feedback_d()
                                  setMenuAnchor(null);
                                }}>
                                  <p>Xóa nhận xét</p>
                                </MenuItem>
                              </Menu>
                            </div>}
                        </div>
                      </div>
                    )
                  })}
                </> :
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
                  <p className='text_3_m'>Không có nhận xét nào!</p>
                  {checkrole.length ?
                    <button style={{
                      padding: '8px 16px', borderRadius: 8, background: 'var(--main)', color: 'white', border: 'none', cursor: 'pointer', display: 'flex',
                      alignItems: 'center', gap: 8
                    }} onClick={() => { c_feedbackset(true) }}>
                      <FeedbackIcon sx={{ fontSize: 16 }} />
                      Nhận xét
                    </button> : null}
                </div>
              }
              </div>}
          </div>
        </Box>
      </Drawer >

      <Popup_Form_0
        open={c_feedback}
        onClose={() => c_feedbackset(false)}
        title="Viết nhận xét"
        fields={feedback_c}
        onSave={feedback_back}
      />
      <Popup_Form_0
        open={u_feedback}
        onClose={() => u_feedbackset(false)}
        title="Viết nhận xét"
        fields={feedback_up}
        onSave={feedback_u}
      />

      {/* SNACKBAR THÀNH CÔNG */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        message="Thao tác thành công"
      />
    </>
  );
}

// DANH SÁCH CÔNG VIỆC VỚI PHÂN TRANG
export default function Task_Read_List({
  student,
  type,
  dataType,
  dataProject,
  token,
  user,
  project,
  users,
  dataFound,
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

  const indexOfLastStudent = (page + 1) * rowsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - rowsPerPage;
  const currentStudents = student.slice(indexOfFirstStudent, indexOfLastStudent);
  return (
    <Box sx={{ width: '100%' }}>
      {currentStudents.reverse().map((item, index) => (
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

export function Update_taskclone({
  name,
  type,
  optype,
  doer,
  opdoer,
  startDate,
  endDate,
  detail,
  notes,
  found,
  found_me,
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
      defaultValue: type || '',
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


function convertTime(isoString) {
  const date = new Date(isoString);
  date.setHours(date.getHours());
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mmMonth = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  return `${hh}:${mm} ngày ${dd}-${mmMonth}-${yyyy}`;
}