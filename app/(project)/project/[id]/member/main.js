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
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import Link from "next/link";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from "dayjs";
import * as XLSX from "xlsx"; // Quan trọng: Import toàn bộ XLSX
import { infoBoxStyle, infoBoxTitle, infoBoxNumber } from "../ui/press";
import { Pie_Chart } from "@/components/(svg)";
import fetchApi from "@/utils/fetchApi";
import Popup_Form_0 from "@/utils/form_0";
import Project_AddMember from "../ui/addmember";
import { Re_Project_Read_One } from "@/data/getdata";

/**
 * Hàm chuyển đổi định dạng Date thành dd/MM/yyyy.
 * @param {string} dateString - Chuỗi ngày tháng (ISO string hoặc format bất kỳ).
 * @returns {string} - Chuỗi đã format theo dd/MM/yyyy hoặc chuỗi rỗng nếu không hợp lệ.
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
 * @returns {Date} - Thời điểm 0h00 của ngày đầu tiên trong tuần (thứ 2).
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
 * @returns {Date} - Thời điểm 23:59:59.999 của ngày cuối tuần (Chủ Nhật).
 */
function getEndOfWeek() {
  const start = getStartOfWeek();
  const end = new Date(start);
  end.setDate(start.getDate() + 6); // Thêm 6 ngày tính từ thứ 2 để ra chủ nhật
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Hàm lấy thời điểm bắt đầu tháng hiện tại.
 * @returns {Date} - Thời điểm 0h00 của ngày 1 trong tháng hiện tại.
 */
function getStartOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
}

/**
 * Hàm lấy thời điểm cuối tháng hiện tại.
 * @returns {Date} - Thời điểm 23:59:59.999 của ngày cuối cùng tháng hiện tại.
 */
function getEndOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
}

/**
 * Lấy ngày bắt đầu sớm nhất (earliest) và ngày kết thúc muộn nhất (latest)
 * từ danh sách công việc chính (không tính subTask).
 * @param {Array} tasks - Mảng các công việc chính.
 * @returns {{ earliest: Date|null, latest: Date|null }}
 */
function getEarliestAndLatest(tasks) {
  if (!tasks || tasks.length === 0) return { earliest: null, latest: null };

  let earliest = new Date(3000, 0, 1); // 1/1/3000
  let latest = new Date(1970, 0, 1);   // 1/1/1970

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

  // Nếu không tìm được task nào có startDate/endDate hợp lệ, trả null
  if (earliest.getFullYear() === 3000) earliest = null;
  if (latest.getFullYear() === 1970) latest = null;

  return { earliest, latest };
}

/**
 * Component chính (Main) đại diện cho trang hiển thị danh sách thành viên và báo cáo công việc.
 * @param {Object} props - Props được truyền vào component.
 * @param {any} props.data - Dữ liệu dự án, trong đó có _id, linkDrive, ...
 * @param {Array} props.members - Danh sách thành viên (có DisplayRole = "Thành viên").
 * @param {Array} props.leader - Danh sách quản lý (có DisplayRole = "Quản lý").
 * @param {Object} props.user - Thông tin tài khoản người dùng hiện tại.
 */
export default function Main({ data, members, leader, user }) {
  const router = useRouter();
  const [reportUserName, setReportUserName] = useState("");
  // Từ khoá tìm kiếm
  const [searchTerm, setSearchTerm] = useState("");
  // Bộ lọc vai trò: "Quản lý", "Thành viên" hoặc "" (hiển thị tất cả)
  const [roleFilter, setRoleFilter] = useState("");

  // Cache công việc dựa theo userId, giúp tránh load lại từ server nhiều lần
  const [tasksCache, setTasksCache] = useState({});

  // Danh sách công việc đã chọn của một user
  const [selectedTasks, setSelectedTasks] = useState([]);
  // Mở / đóng hộp thoại báo cáo
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  // userId được chọn khi xem báo cáo
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Bộ lọc thời gian (startDate, endDate)
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  // Danh sách công việc sau khi lọc theo ngày
  const [filteredTasks, setFilteredTasks] = useState([]);

  // Kiểu lọc nhanh: "day" | "week" | "month" | "all"
  const [filterType, setFilterType] = useState("day");

  // Các state liên quan đến hiển thị thông tin 1 user
  const [selectedUser, setSelectedUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Popup form thay đổi vai trò
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUserForRole, setSelectedUserForRole] = useState(null);
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  /**
   * Tạo mảng fieldsRole để truyền cho form Popup_Form_0 (chỉnh sửa role).
   * Dùng useMemo để tránh re-render không cần thiết.
   */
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

  /**
   * Tạo danh sách tất cả user (gồm leader + members), 
   * đồng thời gắn DisplayRole = "Quản lý" hoặc "Thành viên" 
   * để tiện hiển thị.
   */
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

  /**
   * Lọc user dựa trên searchTerm (Name) và roleFilter (Quản lý, Thành viên).
   */
  const filteredUsers = useMemo(() => {
    return allUsers.filter((userItem) => {
      const matchSearch = userItem.Name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchFilter = roleFilter ? userItem.DisplayRole === roleFilter : true;
      return matchSearch && matchFilter;
    });
  }, [allUsers, searchTerm, roleFilter]);

  /**
   * Đóng dialog thông tin chi tiết user.
   */
  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };

  /**
   * Khi bấm vào nút "Thông tin" để xem chi tiết 1 user.
   * @param {Object} user - Đối tượng userItem.
   */
  const handleUserClick = (user) => {
    setSelectedUser(user);
    setDialogOpen(true);
  };

  /**
   * Hàm mở dialog Báo cáo, gọi API lấy danh sách công việc của 1 user trong 1 project.
   * Dữ liệu được cache lại, nếu đã có thì không gọi lại nữa.
   */
  const handleOpenReport = useCallback(
    async (userId) => {
      setSelectedUserId(userId);
      const userObj = allUsers.find((u) => u._id === userId);
      setReportUserName(userObj?.Name || "N/A");
      setReportDialogOpen(true);

      // Nếu userId chưa có trong cache, thì fetch từ server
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
        // Nếu đã có cache thì chỉ cần set lại từ cache
        setSelectedTasks(tasksCache[userId]);
      }

      // Mặc định filter theo ngày, setStartDate và setEndDate là hôm nay
      setFilterType("day");
      setStartDate(new Date());
      setEndDate(new Date());
    },
    [data._id, tasksCache, allUsers]
  );

  /**
   * Đóng dialog Báo cáo công việc.
   */
  const handleCloseReport = () => {
    setReportDialogOpen(false);
  };

  /**
   * Tính toán số liệu thống kê: tổng công việc, đã hoàn thành, chờ duyệt, đang thực hiện.
   * Mỗi lần filteredTasks thay đổi, useMemo() sẽ chạy lại.
   */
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

  /**
   * Lọc danh sách công việc selectedTasks theo khoảng thời gian startDate và endDate.
   * Nếu startDate hoặc endDate = null nghĩa là hiển thị tất cả.
   */
  const filterTasksByDate = useCallback(() => {
    // Nếu người dùng chọn "Tất cả" => startDate, endDate = null => hiển thị hết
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

  /**
   * Mỗi khi startDate, endDate, hoặc selectedTasks thay đổi, ta lọc lại công việc.
   */
  useEffect(() => {
    filterTasksByDate();
  }, [startDate, endDate, selectedTasks, filterTasksByDate]);

  /**
   * Hàm xử lý thay đổi bộ lọc nhanh: day, week, month, all.
   * @param {string} type - day / week / month / all
   */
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

  /**
   * Hàm chuẩn bị dữ liệu (Array of Arrays) để ghi vào file Excel.
   * Tiêu đề cột: [STT, Tên công việc, Mô tả, Loại công việc, Trạng thái, Ngày bắt đầu]
   * Sau đó duyệt qua mảng filteredTasks, push vào rows.
   * Nếu có subTask thì push thêm dòng con.
   */
  const exportToExcel = () => {
    // 1) Xác định khoảng thời gian hiển thị ở dòng 3
    let displayStart = startDate;
    let displayEnd = endDate;

    if (filterType === "all") {
      // Tìm earliest & latest trong các công việc chính
      const { earliest, latest } = getEarliestAndLatest(selectedTasks);
      displayStart = earliest;
      displayEnd = latest;
    }

    // Chuyển sang format dd/MM/yyyy
    const startString = displayStart ? formatDateToDDMMYYYY(displayStart) : "";
    const endString = displayEnd ? formatDateToDDMMYYYY(displayEnd) : "";

    // 2) Tạo mảng rows (array of arrays)
    const rows = [
      ["Bảng báo cáo công việc dự án", "", "", "", "", "", "", ""],
      // Dòng 2: Người thực hiện
      [`Người thực hiện: ${reportUserName}`, "", "", "", "", "", "", ""],
      // Dòng 3: Từ ngày ... -> Đến ngày ...
      [`Từ ngày: ${startString}`, `Đến ngày: ${endString}`, "", "", "", "", "", ""],
      // Dòng 4: Header cột
      ["STT", "Tên công việc", "Mô tả", "Loại công việc", "Trạng thái", "Ngày bắt đầu", "Ngày kết thúc", "Tài nguyên"],
    ];

    // 3) Gộp dòng đầu (A1:F1) để làm tiêu đề lớn (tùy ý)
    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 5 } },
    ];

    // 4) Duyệt qua danh sách công việc (filteredTasks) để ghi chi tiết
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

      // Nếu có subTask thì ghi tiếp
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
            formatDateToDDMMYYYY(sub.endDate), // hoặc task.endDate
            task.linkDrive ? "https://drive.google.com/drive/folders/" + task.linkDrive : "",
          ]);
        });
      }
    });

    // 5) Tạo worksheet từ rows
    const worksheet = XLSX.utils.aoa_to_sheet(rows);

    // Gắn merges
    if (!worksheet["!merges"]) worksheet["!merges"] = [];
    merges.forEach((m) => worksheet["!merges"].push(m));

    // 6) Tạo workbook, append sheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Báo cáo công việc");

    // 7) Ghi file (tải xuống)
    XLSX.writeFile(workbook, "BaoCaoCongViec.xlsx");
  };

  /**
   * Khi bấm "Chỉnh sửa" để chuyển vai trò Quản lý / Thành viên cho 1 user.
   */
  const handleEditRole = (userItem) => {
    setSelectedUserForRole(userItem);
    setIsFormOpen(true);
  };

  /**
   * Xử lý cập nhật quyền (role) khi người dùng bấm Lưu trên form Popup_Form_0.
   */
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

      // Gọi Re_Project_Read_One để cập nhật dữ liệu mới
      Re_Project_Read_One(data._id);
      router.refresh();

      setIsFormOpen(false);
      setSelectedUserForRole(null);
    } catch (error) {
      alert("Lỗi khi đổi quyền: " + error.message);
    } finally {
      setIsLoadingForm(false);
    }
  };

  /**
   * Phần Render giao diện của trang.
   */
  return (
    <div style={{ fontFamily: "sans-serif", height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "white" }}>
        <p className="text_2" style={{ borderBottom: "1px solid #ccc", paddingBottom: 8, fontWeight: "bold" }}>
          Thành viên trong dự án
        </p>
        <div style={{ display: "flex", gap: 8, margin: "16px 0", alignItems: "center" }}>
          {/* Ô input tìm kiếm theo tên */}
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
          {/* Ô select lọc vai trò (Quản lý, Thành viên, Tất cả) */}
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

          {/* Nút thêm thành viên */}
          <Project_AddMember project={data._id} users={user} members={allUsers} />
        </div>
      </div>

      {/* Danh sách user dạng lưới */}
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

      {/* Hộp thoại Báo cáo công việc */}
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
          Báo cáo công việc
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

            {/* Các nút theo ngày / tuần / tháng / tất cả */}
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

            {/* Nút "Xuất Excel" thay vì "Xuất PDF" */}
            <Button size="small" variant="contained" onClick={exportToExcel}>
              Xuất Excel
            </Button>
          </div>
        </div>

        <DialogContent className="Wrap_Scroll_n" style={{ background: "var(--background)" }}>
          {/* Khối tổng quan số lượng công việc: Tổng, Hoàn thành, Chờ duyệt, Đang thực hiện */}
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

          {/* Nếu không có công việc nào */}
          {(!filteredTasks || filteredTasks.length === 0) ? (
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
              <p
                style={{
                  color: "#555",
                  fontStyle: "italic",
                  textAlign: "center",
                }}
              >
                Không tìm thấy công việc nào!
              </p>
            </div>
          ) : (
            filteredTasks.map((taskItem, index) => (
              <Accordion key={taskItem._id || index} sx={{ marginBottom: 1 }} defaultExpanded={index === 0}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls={`panel-content-${index}`}
                  id={`panel-header-${index}`}
                >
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
        </DialogContent>
      </Dialog>

      {/* Hộp thoại hiển thị thông tin chi tiết thành viên */}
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

      {/* Popup_Form_0: Form Chỉnh sửa quyền (Quản lý / Thành viên) */}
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
