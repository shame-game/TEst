"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import LockPersonRoundedIcon from "@mui/icons-material/LockPersonRounded";
import Image from "next/image";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import Link from "next/link";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { infoBoxStyle, infoBoxTitle, infoBoxNumber } from "../ui/press";
import { Pie_Chart } from "@/components/(svg)";
import fetchApi from "@/utils/fetchApi";
import Popup_Form_0 from "@/utils/form_0";
import Project_AddMember from "../ui/addmember";
import { Re_Noti_Read_All, Re_Project_Read_One, Re_Project_Read_User } from "@/data/getdata";
import CircleNotificationsRoundedIcon from "@mui/icons-material/CircleNotificationsRounded";

/**
 * Hàm chuyển đổi định dạng Date thành dd/MM/yyyy.
 */
function formatDateToDDMMYYYY(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Hàm lấy thời điểm bắt đầu tuần (thứ 2).
 */
function getStartOfWeek() {
  const currentDate = new Date();
  const dayOfWeek = currentDate.getDay(); // 0 = Chủ Nhật, 1 = Thứ Hai,...
  const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  const start = new Date(currentDate.setDate(diff));
  start.setHours(0, 0, 0, 0);
  return start;
}

/**
 * Hàm lấy thời điểm cuối tuần (Chủ Nhật).
 */
function getEndOfWeek() {
  const start = getStartOfWeek();
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Hàm lấy thời điểm bắt đầu tháng hiện tại.
 */
function getStartOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
}

/**
 * Hàm lấy thời điểm cuối tháng hiện tại.
 */
function getEndOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
}

/**
 * Lấy ngày bắt đầu sớm nhất (earliest) và ngày kết thúc muộn nhất (latest)
 * từ danh sách công việc chính (không tính subTask).
 */
function getEarliestAndLatest(tasks) {
  if (!tasks || tasks.length === 0) return { earliest: null, latest: null };

  let earliest = new Date(3000, 0, 1);
  let latest = new Date(1970, 0, 1);

  tasks.forEach((t) => {
    if (t.startDate) {
      const start = new Date(t.startDate);
      if (start < earliest) earliest = start;
    }
    if (t.endDate) {
      const end = new Date(t.endDate);
      if (end > latest) latest = end;
    }
  });

  if (earliest.getFullYear() === 3000) earliest = null;
  if (latest.getFullYear() === 1970) latest = null;

  return { earliest, latest };
}

/**
 * Component chính (Main) đại diện cho trang hiển thị danh sách thành viên và báo cáo công việc.
 */
export default function Main({ data, members, leader, user, noti }) {
  const router = useRouter();

  // Từ khoá tìm kiếm
  const [searchTerm, setSearchTerm] = useState("");
  // Bộ lọc vai trò
  const [roleFilter, setRoleFilter] = useState("");

  // Cache công việc (userId => tasks[])
  const [tasksCache, setTasksCache] = useState({});

  // Công việc đang xem báo cáo
  const [selectedTasks, setSelectedTasks] = useState([]);
  // userId khi xem báo cáo
  const [selectedUserId, setSelectedUserId] = useState(null);
  // Tên user khi xem báo cáo
  const [reportUserName, setReportUserName] = useState("");

  // Dialog Báo cáo
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  // Dải ngày lọc công việc
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  // Kết quả lọc
  const [filteredTasks, setFilteredTasks] = useState([]);

  // Kiểu lọc nhanh: day | week | month | all
  const [filterType, setFilterType] = useState("day");

  // Dialog hiển thị thông tin user
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Popup form thay đổi vai trò
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUserForRole, setSelectedUserForRole] = useState(null);
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  // Dialog thông báo (cài đặt notification)
  const [openNoti, setopenNoti] = useState(false);

  // *Thủ thuật* key để buộc TimePicker re-render
  const [timeKey, setTimeKey] = useState(0);

  // Các state cài đặt thông báo
  const [frequency, setFrequency] = useState("day");
  const [selectedDayOfWeek, setSelectedDayOfWeek] = useState("monday");
  const [selectedDayOfMonth, setSelectedDayOfMonth] = useState(1);
  const [notificationTime, setNotificationTime] = useState(dayjs().hour(9).minute(0));

  // Mảng fields cho popup form chỉnh sửa role
  const fieldsRole = useMemo(() => {
    return [
      {
        type: "select",
        name: "role",
        label: "Vai trò",
        required: true,
        options: [
          { label: "Quản lý", value: 1 },
          { label: "Thành viên", value: 2 },
        ],
      },
    ];
  }, []);

  // Tạo mảng tất cả user
  const allUsers = useMemo(() => {
    const leaderList = leader.map((item) => ({
      ...item,
      DisplayRole: "Quản lý",
    }));
    const memberList = members.map((item) => ({
      ...item,
      DisplayRole: "Thành viên",
    }));
    return [...leaderList, ...memberList];
  }, [members, leader]);

  // Lọc user theo searchTerm & roleFilter
  const filteredUsers = useMemo(() => {
    return allUsers.filter((userItem) => {
      const matchSearch = userItem.Name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchFilter = roleFilter ? userItem.DisplayRole === roleFilter : true;
      return matchSearch && matchFilter;
    });
  }, [allUsers, searchTerm, roleFilter]);

  // Mở dialog Thông tin user
  const handleUserClick = (user) => {
    setSelectedUser(user);
    setDialogOpen(true);
  };

  // Đóng dialog Thông tin user
  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };

  // Mở dialog Báo cáo
  const handleOpenReport = useCallback(
    async (userId) => {
      setSelectedUserId(userId);
      const userObj = allUsers.find((u) => u._id === userId);
      setReportUserName(userObj?.Name || "N/A");
      setReportDialogOpen(true);

      if (!tasksCache[userId]) {
        try {
          const response = await fetchApi("/task_user_p", {
            method: "POST",
            body: { project: data._id, userId },
          });
          setTasksCache((previousCache) => ({
            ...previousCache,
            [userId]: response || [],
          }));
          setSelectedTasks(response || []);
        } catch (error) {
          console.error("Lỗi khi tải dữ liệu công việc:", error);
        }
      } else {
        setSelectedTasks(tasksCache[userId]);
      }

      setFilterType("day");
      setStartDate(new Date());
      setEndDate(new Date());
    },
    [data._id, tasksCache, allUsers]
  );

  // Đóng dialog Báo cáo
  const handleCloseReport = () => {
    setReportDialogOpen(false);
  };

  // Lọc công việc khi startDate/endDate thay đổi
  const filterTasksByDate = useCallback(() => {
    if (!startDate || !endDate) {
      setFilteredTasks(selectedTasks);
      return;
    }
    const newFiltered = selectedTasks.filter((task) => {
      const taskDate = new Date(task.startDate);
      return taskDate >= startDate && taskDate <= endDate;
    });
    setFilteredTasks(newFiltered);
  }, [selectedTasks, startDate, endDate]);

  useEffect(() => {
    filterTasksByDate();
  }, [startDate, endDate, selectedTasks, filterTasksByDate]);

  // Khi chọn kiểu lọc nhanh day/week/month/all
  const handleFilterRange = (type) => {
    setFilterType(type);
    switch (type) {
      case "day":
        setStartDate(new Date());
        setEndDate(new Date());
        break;
      case "week":
        setStartDate(getStartOfWeek());
        setEndDate(getEndOfWeek());
        break;
      case "month":
        setStartDate(getStartOfMonth());
        setEndDate(getEndOfMonth());
        break;
      case "all":
      default:
        setStartDate(null);
        setEndDate(null);
        setFilteredTasks(selectedTasks);
        break;
    }
  };

  // Thống kê số lượng công việc
  const { totalTasks, completedTasks, pendingApprovalTasks, inProgressTasks } = useMemo(() => {
    let totalCount = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let inprogressCount = 0;

    filteredTasks.forEach((task) => {
      totalCount++;
      if (task.checkerDone) {
        completedCount++;
      } else {
        if (task.done && !task.checkerDone) {
          pendingCount++;
        } else {
          inprogressCount++;
        }
      }
    });

    return {
      totalTasks: totalCount,
      completedTasks: completedCount,
      pendingApprovalTasks: pendingCount,
      inProgressTasks: inprogressCount,
    };
  }, [filteredTasks]);

  // Xuất Excel
  const exportToExcel = () => {
    let displayStart = startDate;
    let displayEnd = endDate;

    if (filterType === "all") {
      const { earliest, latest } = getEarliestAndLatest(selectedTasks);
      displayStart = earliest;
      displayEnd = latest;
    }

    const startString = displayStart ? formatDateToDDMMYYYY(displayStart) : "";
    const endString = displayEnd ? formatDateToDDMMYYYY(displayEnd) : "";

    const rows = [
      ["Bảng báo cáo công việc", "", "", "", "", "", "", ""],
      [`Người thực hiện: ${reportUserName}`, "", "", "", "", "", "", ""],
      [`Từ ngày: ${startString}` + ` Đến ngày: ${endString}`, "", "", "", "", "", "", ""],
      ["STT", "Tên công việc", "Mô tả", "Loại công việc", "Trạng thái", "Ngày bắt đầu", "Ngày kết thúc", "Tài nguyên"],
    ];

    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 7 } },
    ];

    filteredTasks.forEach((task, index) => {
      rows.push([
        `${index + 1}`,
        task.name || "N/A",
        task.description || "",
        task.taskCategory?.name || "",
        task.checkerDone ? "Đã duyệt" : "Chưa duyệt",
        formatDateToDDMMYYYY(task.startDate),
        formatDateToDDMMYYYY(task.endDate),
        task.linkDrive ? "https://drive.google.com/drive/folders/" + task.linkDrive : "",
      ]);

      if (task.subTask && task.subTask.length > 0) {
        task.subTask.forEach((sub, sIndex) => {
          rows.push([
            `${index + 1}.${sIndex + 1}`,
            sub.name || "N/A",
            sub.description || "",
            sub.taskCategory?.name || "",
            sub.done && sub.checkdone
              ? "Hoàn thành"
              : sub.done && !sub.checkdone
              ? "Chờ duyệt"
              : "Đang thực hiện",
            formatDateToDDMMYYYY(sub.startDate),
            formatDateToDDMMYYYY(sub.endDate),
            task.linkDrive ? "https://drive.google.com/drive/folders/" + task.linkDrive : "",
          ]);
        });
      }
    });

    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    if (!worksheet["!merges"]) worksheet["!merges"] = [];
    merges.forEach((m) => worksheet["!merges"].push(m));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Báo cáo công việc");
    XLSX.writeFile(workbook, "BaoCaoCongViec.xlsx");
  };

  /**
   * Mở dialog cài đặt thông báo.
   * Tìm trong mảng noti xem có cấu hình userId + projectId tương ứng không.
   * Nếu có thì parse thời gian theo "HH:mm", nếu không thì set mặc định.
   * Sau đó ép TimePicker re-render bằng cách tăng timeKey.
   */
  const open_noti = (uid) => {
    setSelectedUserId(uid);

    // Tìm cấu hình của user này cho dự án hiện tại
    const userNoti = noti.find(
      (item) => item.userId === uid && item.projectId === data._id
    );

    if (userNoti) {
      setFrequency(userNoti.frequency || "none");
      setSelectedDayOfWeek(userNoti.dayOfWeek || "monday");
      setSelectedDayOfMonth(userNoti.dayOfMonth || 1);

      // Parse thời gian nếu đã có
      const parsedTime = dayjs(userNoti.time, "HH:mm");
      if (userNoti.time && parsedTime.isValid()) {
        setNotificationTime(parsedTime);
      } else {
        setNotificationTime(dayjs().hour(9).minute(0));
      }
    } else {
      // Nếu chưa có cài đặt thì set giá trị mặc định
      setFrequency("none");
      setSelectedDayOfWeek("monday");
      setSelectedDayOfMonth(1);
      setNotificationTime(dayjs().hour(9).minute(0));
    }

    // Mỗi lần mở dialog, ép TimePicker render lại
    setTimeKey((prev) => prev + 1);

    setopenNoti(true);
  };

  // Xử lý thay đổi chu kỳ
  const handleFrequencyChange = (event) => {
    setFrequency(event.target.value);
  };

  // Xử lý chọn thứ trong tuần
  const handleDayOfWeekChange = (event) => {
    setSelectedDayOfWeek(event.target.value);
  };

  // Xử lý chọn ngày trong tháng
  const handleDayOfMonthChange = (event) => {
    setSelectedDayOfMonth(event.target.value);
  };

  // Xử lý thay đổi giờ thông báo
  const handleNotificationTimeChange = (newValue) => {
    // newValue có thể null nếu user xóa giờ → fallback 9:00
    setNotificationTime(newValue || dayjs().hour(9).minute(0));
  };

  // Lưu cài đặt thông báo
  const handleSaveNotification = async () => {
    const payload = {
      userId: selectedUserId,
      projectId: data._id,
      frequency,
      dayOfWeek: frequency === "week" ? selectedDayOfWeek : null,
      dayOfMonth: frequency === "month" ? selectedDayOfMonth : null,
      // format ra "HH:mm" để lưu
      time: notificationTime.format("HH:mm"),
    };
    await fetchApi("/noti_c", { method: "POST", body: JSON.stringify(payload) });
    router.refresh()
    Re_Noti_Read_All()
    setopenNoti(false);
  };

  // Mở form đổi quyền
  const handleEditRole = (userItem) => {
    setSelectedUserForRole(userItem);
    setIsFormOpen(true);
  };

  // Lưu quyền
  const handleSaveRole = async (formData) => {
    try {
      setIsLoadingForm(true);
      const payload = {
        targetUserId: selectedUserForRole?._id,
        role: formData.role,
        projectId: data._id,
      };
      await fetch("/api/p_changerole", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      Re_Project_Read_One(data._id);
      Re_Project_Read_User()
      router.refresh();
      setIsFormOpen(false);
      setSelectedUserForRole(null);
    } catch (error) {
      alert("Lỗi khi đổi quyền: " + error.message);
    } finally {
      setIsLoadingForm(false);
    }
  };
  
  
  return (
    <div style={{ fontFamily: "sans-serif", height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "white" }}>
        <p className="text_2" style={{ borderBottom: "1px solid #ccc", paddingBottom: 8, fontWeight: "bold" }}>
          Thành viên trong dự án
        </p>
        <div style={{ display: "flex", gap: 8, margin: "16px 0", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Tìm kiếm thành viên..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            style={{
              width: "calc(75%)",
              padding: "10.5px",
              borderRadius: 4,
              border: "1px solid #ccc",
              outline: "none",
            }}
          />
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            style={{
              padding: "10px",
              borderRadius: 4,
              border: "1px solid #ccc",
              minWidth: 150,
              outline: "none",
              flex: 1,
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
          listStyle: "none",
          overflowY: "auto",
          background: "white",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8,
          padding: 3,
          marginRight: -8,
        }}
        className="Wrap_Scroll"
      >
        {filteredUsers.length > 0 ? (
          filteredUsers.map((userItem, index) => (
            <div
              key={index}
              style={{
                border: "1px solid #ddd",
                borderRadius: 3,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: 145,
                background: "#f9f9f9",
              }}
            >
              <div style={{ display: "flex", gap: 8, padding: 16, alignItems: "center" }}>
                <Image
                  src={
                    userItem.avatar ||
                    "https://lh3.googleusercontent.com/d/1S0ozenwGvDwjWs4F0hbe3E87MUt6cFvQ"
                  }
                  alt="Avatar"
                  width={50}
                  height={50}
                  style={{ borderRadius: "50%" }}
                  priority
                />
                <div style={{ display: "flex", flexDirection: "column", alignItems: "start", gap: 3 }}>
                  <h3 className="text_3" style={{ fontSize: 16, color: "#333", textAlign: "start" }}>
                    {userItem.Name}
                  </h3>
                  <p className="text_4_m" style={{ color: "#777" }}>
                    Vai trò: {userItem.DisplayRole}
                  </p>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 6,
                  background: "#fff",
                  padding: "5px 16px",
                  borderTop: "1px solid #ddd",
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
                <Tooltip title="Thông báo">
                  <IconButton size="small" onClick={() => open_noti(userItem._id)}>
                    <CircleNotificationsRoundedIcon w={20} h={20} c="#0000008a" />
                  </IconButton>
                </Tooltip>
              </div>
            </div>
          ))
        ) : (
          <p
            style={{
              color: "#555",
              fontStyle: "italic",
              gridColumn: "span 4",
              textAlign: "center",
            }}
          >
            Không tìm thấy thành viên nào.
          </p>
        )}
      </div>

      {/* Dialog cài đặt thông báo */}
      <Dialog open={openNoti} onClose={() => setopenNoti(false)} maxWidth="md" fullWidth>
        <div
          className="Title_Popup"
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid #ddd",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <p className="text_3">Cài đặt thông báo</p>
          <IconButton size="small" onClick={() => setopenNoti(false)}>
            <CancelRoundedIcon />
          </IconButton>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            padding: 16,
            overflow: "hidden",
            overflowY: "auto",
          }}
          className="Wrap_Scroll"
        >
          <FormControl fullWidth size="small">
            <InputLabel>Chu kỳ</InputLabel>
            <Select label="Chu kỳ" value={frequency} onChange={handleFrequencyChange}>
              <MenuItem value="day">Thông báo hằng ngày</MenuItem>
              <MenuItem value="week">Thông báo theo tuần</MenuItem>
              <MenuItem value="month">Thông báo theo tháng</MenuItem>
              <MenuItem value="none">Tắt thông báo</MenuItem>
            </Select>
          </FormControl>

          {frequency === "week" && (
            <FormControl fullWidth size="small">
              <InputLabel>Chọn thứ</InputLabel>
              <Select label="Chọn thứ" value={selectedDayOfWeek} onChange={handleDayOfWeekChange}>
                <MenuItem value="monday">Thứ 2</MenuItem>
                <MenuItem value="tuesday">Thứ 3</MenuItem>
                <MenuItem value="wednesday">Thứ 4</MenuItem>
                <MenuItem value="thursday">Thứ 5</MenuItem>
                <MenuItem value="friday">Thứ 6</MenuItem>
                <MenuItem value="saturday">Thứ 7</MenuItem>
                <MenuItem value="sunday">Chủ nhật</MenuItem>
              </Select>
            </FormControl>
          )}

          {frequency === "month" && (
            <FormControl fullWidth size="small">
              <InputLabel>Chọn ngày</InputLabel>
              <Select label="Chọn ngày" value={selectedDayOfMonth} onChange={handleDayOfMonthChange}>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                  <MenuItem key={day} value={day}>
                    Ngày {day}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {frequency !== "none" && (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <TimePicker
                key={timeKey} // Quan trọng để re-render
                label="Giờ thông báo"
                value={notificationTime}
                onChange={handleNotificationTimeChange}
                ampm={false}
                format="HH:mm"
                slotProps={{ textField: { size: "small" } }}
              />
            </LocalizationProvider>
          )}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            padding: "8px 16px",
            borderTop: "1px solid #ddd",
          }}
        >
          <Button variant="outlined" onClick={() => setopenNoti(false)}>
            Hủy
          </Button>
          <Button variant="contained" onClick={handleSaveNotification}>
            Lưu
          </Button>
        </div>
      </Dialog>

      {/* Dialog Báo cáo công việc */}
      <Dialog open={reportDialogOpen} onClose={handleCloseReport} maxWidth="lg" fullWidth>
        <div
          className="Title_Popup"
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid #ddd",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <p className="text_3"> Báo cáo công việc</p>
          <div style={{ display: "flex", gap: "6px" }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker", "DatePicker"]} sx={{ p: 0, alignItems: "center" }}>
                <DatePicker
                  value={startDate ? dayjs(startDate) : null}
                  onChange={(newValue) => setStartDate(newValue ? newValue.toDate() : null)}
                  size="small"
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: { fontSize: "12px", width: "90px", marginLeft: "6px !important" },
                    },
                  }}
                />
                <div style={{ height: "100%", marginLeft: "8px" }} className="flexCenter text_2">
                  -
                </div>
                <DatePicker
                  value={endDate ? dayjs(endDate) : null}
                  onChange={(newValue) => setEndDate(newValue ? newValue.toDate() : null)}
                  size="small"
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: { fontSize: "12px", width: "90px", marginLeft: "6px !important" },
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange("day")}
              style={{
                backgroundColor: filterType === "day" ? "#d8e2ff" : "",
                borderColor: filterType === "day" ? "#3f51b5" : "",
              }}
            >
              Theo ngày
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange("week")}
              style={{
                backgroundColor: filterType === "week" ? "#d8e2ff" : "",
                borderColor: filterType === "week" ? "#3f51b5" : "",
              }}
            >
              Theo tuần
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange("month")}
              style={{
                backgroundColor: filterType === "month" ? "#d8e2ff" : "",
                borderColor: filterType === "month" ? "#3f51b5" : "",
              }}
            >
              Theo tháng
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleFilterRange("all")}
              style={{
                backgroundColor: filterType === "all" ? "#d8e2ff" : "",
                borderColor: filterType === "all" ? "#3f51b5" : "",
              }}
            >
              Tất cả
            </Button>
            <Button size="small" variant="contained" onClick={exportToExcel}>
              Xuất Excel
            </Button>
          </div>
        </div>
        <DialogContent className="Wrap_Scroll_n" style={{ background: "var(--background)" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              marginBottom: "20px",
              gap: 10,
            }}
          >
            <div style={infoBoxStyle("#2196F3")}>
              <div style={infoBoxTitle}>Tổng</div>
              <div style={infoBoxNumber}>{totalTasks}</div>
            </div>
            <div style={infoBoxStyle("#4CAF50")}>
              <div style={infoBoxTitle}>Hoàn thành</div>
              <div style={infoBoxNumber}>{completedTasks}</div>
            </div>
            <div style={infoBoxStyle("#eec800")}>
              <div style={infoBoxTitle}>Chờ duyệt</div>
              <div style={infoBoxNumber}>{pendingApprovalTasks}</div>
            </div>
            <div style={infoBoxStyle("#9E9E9E")}>
              <div style={infoBoxTitle}>Đang thực hiện</div>
              <div style={infoBoxNumber}>{inProgressTasks}</div>
            </div>
          </div>
          {!filteredTasks || filteredTasks.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px 0",
              }}
            >
              <Image
                src="https://lh3.googleusercontent.com/d/1U-VnSQPNONUr2jwuxg2eR0s4I7dLsF6o"
                alt="Không tìm thấy công việc"
                width={200}
                height={200}
                style={{ borderRadius: "50%" }}
                priority
              />
              <p style={{ color: "#555", fontStyle: "italic", textAlign: "center" }}>
                Không tìm thấy công việc nào!
              </p>
            </div>
          ) : (
            filteredTasks.map((taskItem, index) => (
              <Accordion key={taskItem._id || index} sx={{ marginBottom: 1 }} defaultExpanded={index === 0}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <p className="text_3">
                      {taskItem.name?.length > 80
                        ? `${taskItem.name.substring(0, 80)}...`
                        : taskItem.name}
                    </p>
                    <span
                      style={{
                        backgroundColor: taskItem.checkerDone ? "#28a745" : "red",
                        color: "#fff",
                        borderRadius: "16px",
                        padding: "3px 8px",
                        fontSize: "12px",
                        display: "flex",
                        alignItems: "center",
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
                          <CancelRoundedIcon sx={{ fontSize: 19, color: "white" }} />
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
                        display: "flex",
                        gap: 16,
                        padding: 12,
                        border: "thin solid var(--background_1)",
                        borderRadius: 3,
                        background: "white",
                        width: "calc(100% - 24px)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 0.5 }}>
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
                    <div style={{ marginTop: 10, color: "#666", fontStyle: "italic" }}>
                      Mô tả: {taskItem.description}
                    </div>
                  )}
                  <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px", marginTop: 16 }}>
                    {taskItem.subTask && taskItem.subTask.length > 0 ? (
                      taskItem.subTask.map((subTaskItem, subIndex) => (
                        <div key={subTaskItem._id || subIndex} style={{ padding: "8px 0" }}>
                          <div style={{ display: "flex", alignItems: "center", marginBottom: "5px", gap: 8 }}>
                            <strong>{subTaskItem.name}</strong>
                            {subTaskItem.taskCategory?.name && (
                              <span
                                style={{
                                  backgroundColor: "#28a745",
                                  color: "#fff",
                                  borderRadius: "8px",
                                  padding: "2px 8px",
                                  fontSize: "12px",
                                }}
                              >
                                {subTaskItem.taskCategory.name}
                              </span>
                            )}
                            <span
                              style={{
                                backgroundColor:
                                  subTaskItem.done && subTaskItem.checkdone
                                    ? "#28a745"
                                    : subTaskItem.done && !subTaskItem.checkdone
                                    ? "orange"
                                    : "red",
                                color: "#fff",
                                borderRadius: "8px",
                                padding: "2px 8px",
                                fontSize: "12px",
                              }}
                            >
                              {subTaskItem.done && subTaskItem.checkdone
                                ? "Hoàn thành"
                                : subTaskItem.done && !subTaskItem.checkdone
                                ? "Chờ duyệt"
                                : "Đang thực hiện"}
                            </span>
                          </div>
                          <div style={{ fontSize: "14px", color: "#777", marginBottom: 3 }}>
                            Ngày bắt đầu: {formatDateToDDMMYYYY(subTaskItem.startDate)}
                          </div>
                          <div style={{ fontSize: "14px" }}>
                            Người thực hiện: {subTaskItem.doer?.name || "N/A"}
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
          {console.log(filteredTasks)
          }
        </DialogContent>
      </Dialog>

      {/* Dialog Thông tin chi tiết user */}
      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <div
          className="Title_Popup"
          style={{
            padding: 16,
            borderBottom: "thin solid var(--background_1)",
            fontWeight: "bold",
            fontSize: "18px",
          }}
        >
          Thông tin chi tiết
        </div>
        <DialogContent>
          {selectedUser ? (
            <div style={{ padding: "10px", display: "flex", flexDirection: "column", gap: 8 }}>
              <p>
                <strong>Họ và tên:</strong> {selectedUser.Name}
              </p>
              <p>
                <strong>Email:</strong> {selectedUser.Email || "Không có thông tin"}
              </p>
              <p>
                <strong>Số điện thoại:</strong> {selectedUser.Phone || "Không có thông tin"}
              </p>
              <p>
                <strong>Vai trò:</strong> {selectedUser.DisplayRole}
              </p>
              <p>
                <strong>Địa chỉ:</strong> {selectedUser.Address || "Không có thông tin"}
              </p>
            </div>
          ) : (
            <p>Không có thông tin chi tiết.</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Form đổi vai trò */}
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
