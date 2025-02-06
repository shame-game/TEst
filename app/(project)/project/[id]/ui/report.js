"use client";

import React, { useState, useMemo } from "react";
import { infoBoxStyle, infoBoxTitle, infoBoxNumber } from "./press";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Button from "@mui/material/Button";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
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
import * as XLSX from "xlsx";
import { Re_Task_Read_All } from "@/data/getdata";

// --------------------------------------------------
// Hàm hỗ trợ
// --------------------------------------------------
function formatDateToDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function isDateRangeOverlap(subStart, subEnd, filterStart, filterEnd) {
  const sStart = new Date(subStart);
  const sEnd = new Date(subEnd);
  const fStart = new Date(filterStart);
  const fEnd = new Date(filterEnd);

  if (isNaN(sStart) || isNaN(sEnd) || isNaN(fStart) || isNaN(fEnd)) {
    return false;
  }

  return sStart <= fEnd && sEnd >= fStart;
}

// Ví dụ tính ngày hôm nay
function getTodayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  return { start, end };
}

// Ví dụ tính tuần này (Thứ hai -> Chủ nhật)
function getThisWeekRange() {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=CN, 1=Th2,...
  const distanceToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - distanceToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { start: monday, end: sunday };
}

// Ví dụ tính tháng này
function getThisMonthRange() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { start: firstDay, end: lastDay };
}

// --------------------------------------------------
// Component
// --------------------------------------------------
export default function Report({
  data = [],     // danh sách task
  type = [], 
  project// danh sách type (mảng) - truyền vào để lookup
}) {
  const [open, setOpen] = useState(false);

  // Ngày lọc & loại lọc
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [filterType, setFilterType] = useState("day");

  // Mở/đóng dialog
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Tạo map để tra cứu name theo _id
  // key: type._id, value: type.name
  const typeMap = useMemo(() => {
    const map = {};
    type.forEach((t) => {
      map[t._id] = t.name;
    });
    return map;
  }, [type]);

  // ------------------------------------
  // Handle nút filter
  // ------------------------------------
  const handleFilterRange = (type) => {
    setFilterType(type);
    if (type === "day") {
      const { start, end } = getTodayRange();
      setStartDate(start);
      setEndDate(end);
    } else if (type === "week") {
      const { start, end } = getThisWeekRange();
      setStartDate(start);
      setEndDate(end);
    } else if (type === "month") {
      const { start, end } = getThisMonthRange();
      setStartDate(start);
      setEndDate(end);
    } else {
      // "all" => không giới hạn (hoặc range rất rộng)
      setStartDate(new Date("1970-01-01"));
      setEndDate(new Date("2099-12-31"));
    }
  };

  // ------------------------------------
  // Lọc data -> filteredData (task + subtask)
  // Chỉ những subtask overlap => hiển thị
  // ------------------------------------
  const filteredData = useMemo(() => {
    const fStart = new Date(startDate);
    const fEnd = new Date(endDate);
    if (fStart > fEnd) return [];

    return data
      .map((task) => {
        if (!task.subTask || task.subTask.length === 0) return null;

        // Lọc subTask
        const filteredSub = task.subTask.filter((sub) => {
          if (!sub.startDate || !sub.endDate) return false;
          return isDateRangeOverlap(sub.startDate, sub.endDate, fStart, fEnd);
        });
        if (filteredSub.length === 0) return null;

        // Trả về task + subTask đã lọc
        return {
          ...task,
          subTask: filteredSub,
        };
      })
      .filter((t) => t !== null);
  }, [data, startDate, endDate]);

  // ------------------------------------
  // Tính toán thống kê subtask:
  // - Tổng: số subtask hiển thị
  // - Hoàn thành (checkdone = true)
  // - Chờ duyệt (checkdone = false && done = true)
  // - Đang thực hiện (còn lại)
  // ------------------------------------
  const { totalTask, doneTask, waitTask, doingTask } = useMemo(() => {
    let total = 0;
    let done = 0;
    let wait = 0;
    let doing = 0;

    filteredData.forEach((task) => {
      task.subTask.forEach((sub) => {
        total += 1;
        if (sub.checkdone === true) {
          done += 1;
        } else if (sub.checkdone === false && sub.done === true) {
          wait += 1;
        } else {
          doing += 1;
        }
      });
    });

    return {
      totalTask: total,
      doneTask: done,
      waitTask: wait,
      doingTask: doing,
    };
  }, [filteredData]);

  // ------------------------------------
  // Xuất Excel
  // ------------------------------------
  const exportToExcel = () => {
    const startString = formatDateToDDMMYYYY(startDate);
    const endString = formatDateToDDMMYYYY(endDate);

    const rows = [
      [`BẢNG BÁO CÁO CÔNG VIỆC DỰ ÁN ${project.name.toUpperCase()}`, "", "", "", "", "", "", ""],
      [`Khoảng thời gian: ${startString} - ${endString}`, "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      [
      "STT",
      "Tên công việc (Task)",
      "Mô tả",
      "Loại công việc", // Lấy từ typeMap
      "Trạng thái (Task)",
      "Ngày bắt đầu",
      "Ngày kết thúc",
      "Tài nguyên",
      ],
    ];

    // Gộp cột (merges)
    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } },
    ];

    let rowIndex = 3; // dòng bắt đầu sau header
    filteredData.forEach((task, index) => {
      // Lấy loại công việc của task chính qua typeMap
      let mainTypeName = "";
      if (typeof task.taskCategory === "string") {
        // taskCategory là ID string
        mainTypeName = typeMap[task.taskCategory] || "";
      } else if (typeof task.taskCategory === "object") {
        // có thể taskCategory = { _id: "...", ... }
        const objId = task.taskCategory._id;
        mainTypeName = objId ? (typeMap[objId] || "") : "";
      }

      // Dòng cho Task chính
      rows.push([
        `${index + 1}`, // STT cho Task chính
        task.name || "",
        task.detail || "",
        mainTypeName,
        task.checkerDone ? "Đã duyệt" : "Chưa duyệt",
        formatDateToDDMMYYYY(task.startDate),
        formatDateToDDMMYYYY(task.endDate),
        task.linkDrive ? "https://drive.google.com/drive/folders/" + task.linkDrive : "",
      ]);
      rowIndex++;

      // Rồi push các subTask (không có STT)
      if (task.subTask && task.subTask.length > 0) {
        task.subTask.forEach((sub) => {
          // Trạng thái sub
          let subState = "Đang thực hiện";
          if (sub.checkdone === true) {
            subState = "Hoàn thành";
          } else if (sub.checkdone === false && sub.done === true) {
            subState = "Chờ duyệt";
          }

          rows.push([
            "", // Subtask không hiển thị STT
            sub.name || "",
            sub.detail || "",
            // sub.taskCategory?.name (theo yêu cầu cũ)
            sub.taskCategory?.name || "",
            subState,
            formatDateToDDMMYYYY(sub.startDate),
            formatDateToDDMMYYYY(sub.endDate),
            task.linkDrive
              ? "https://drive.google.com/drive/folders/" + task.linkDrive
              : "",
          ]);
          rowIndex++;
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

  // ------------------------------------
  // Render
  // ------------------------------------
  return (
    <>
      <div
        onClick={handleOpen}
        style={{
          padding: "10px 16px",
          background: "var(--main)",
          color: "white",
          borderRadius: 5,
          cursor: "pointer",
          marginTop: 32,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <AssessmentRoundedIcon />
        Báo cáo dự án
      </div>

      <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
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

          {/* Bộ lọc theo ngày & Nút */}
          <div style={{ display: "flex", gap: "6px" }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker", "DatePicker"]} sx={{ p: 0, alignItems: "center" }}>
                <DatePicker
                  value={dayjs(startDate)}
                  onChange={(newValue) => {
                    setFilterType("custom");
                    setStartDate(newValue ? newValue.toDate() : null);
                  }}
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
                  value={dayjs(endDate)}
                  onChange={(newValue) => {
                    setFilterType("custom");
                    setEndDate(newValue ? newValue.toDate() : null);
                  }}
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

            {/* Xuất Excel */}
            <Button size="small" variant="contained" onClick={exportToExcel}>
              Xuất Excel
            </Button>
          </div>
        </div>

        <DialogContent className="Wrap_Scroll_n" style={{ background: "var(--background)" }}>
          {/* Box thống kê */}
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
              <div style={infoBoxNumber}>{totalTask}</div>
            </div>
            <div style={infoBoxStyle("#4CAF50")}>
              <div style={infoBoxTitle}>Hoàn thành</div>
              <div style={infoBoxNumber}>{doneTask}</div>
            </div>
            <div style={infoBoxStyle("#eec800")}>
              <div style={infoBoxTitle}>Chờ duyệt</div>
              <div style={infoBoxNumber}>{waitTask}</div>
            </div>
            <div style={infoBoxStyle("#9E9E9E")}>
              <div style={infoBoxTitle}>Đang thực hiện</div>
              <div style={infoBoxNumber}>{doingTask}</div>
            </div>
          </div>

          {/* Danh sách công việc */}
          {filteredData.length === 0 ? (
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
            filteredData.map((taskItem, index) => (
              <Accordion key={taskItem._id || index} sx={{ marginBottom: 1 }}>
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
                  {taskItem.linkDrive && (
                    <Link
                      href={`https://drive.google.com/drive/folders/${taskItem.linkDrive}`}
                      target="_blank"
                    >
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
                  )}
                  {taskItem.detail && (
                    <div style={{ marginTop: 10, color: "#666", fontStyle: "italic" }}>
                      Mô tả: {taskItem.detail}
                    </div>
                  )}

                  <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px", marginTop: 16 }}>
                    {taskItem.subTask && taskItem.subTask.length > 0 ? (
                      taskItem.subTask.map((subTaskItem, subIndex) => {
                        // Xác định trạng thái
                        let subState = "Đang thực hiện";
                        if (subTaskItem.checkdone === true) {
                          subState = "Hoàn thành";
                        } else if (subTaskItem.checkdone === false && subTaskItem.done === true) {
                          subState = "Chờ duyệt";
                        }
                        return (
                          <div key={subTaskItem._id || subIndex} style={{ padding: "8px 0" }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                marginBottom: "5px",
                                gap: 8,
                              }}
                            >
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
                                    subState === "Hoàn thành"
                                      ? "#28a745"
                                      : subState === "Chờ duyệt"
                                        ? "orange"
                                        : "red",
                                  color: "#fff",
                                  borderRadius: "8px",
                                  padding: "2px 8px",
                                  fontSize: "12px",
                                }}
                              >
                                {subState}
                              </span>
                            </div>
                            <div style={{ fontSize: "14px", color: "#777", marginBottom: 3 }}>
                              Ngày bắt đầu: {formatDateToDDMMYYYY(subTaskItem.startDate)}
                            </div>
                            <div style={{ fontSize: "14px" }}>
                              Ngày kết thúc: {formatDateToDDMMYYYY(subTaskItem.endDate)}
                            </div>
                            <div style={{ fontSize: "14px", marginTop: 5 }}>
                              Người thực hiện: {subTaskItem.doer?.name || "N/A"}
                            </div>
                          </div>
                        );
                      })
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
    </>
  );
}
