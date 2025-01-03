"use client";
import { formatDateToDDMMYYYY } from "@/app/function";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
} from "@mui/material";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from "@mui/material";
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import Link from "next/link";

function getMonthMatrix(year, month) {
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();

  let currentDay = 1 - firstDayOfWeek;
  const weeks = [];
  for (let w = 0; w < 6; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      if (currentDay < 1 || currentDay > lastDate) {
        week.push(null);
      } else {
        week.push(currentDay);
      }
      currentDay++;
    }
    weeks.push(week);
  }
  return weeks;
}

export default function Calendar_Main({
  year,
  month,
  events,     // mảng dự án
  filters,    // chứa filters[projectName], filters.taskType, ...
  onPrevMonth,
  onNextMonth,
  project,    // tương tự events
  task,       // mảng task chính (có subTask bên trong)
}) {
  const weeks = getMonthMatrix(year, month);

  // State dùng để lưu ngày được hover
  const [hoveredDay, setHoveredDay] = useState(null);

  // State và hàm xử lý dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null); // ví dụ: 10, 12,...
  const [selectedTasks, setSelectedTasks] = useState([]); // danh sách task trong ngày

  // Lọc công việc theo filters và tháng (chỉ lọc task chính, KHÔNG gộp subTask)
  const filteredTasks = task.filter((t) => {
    // Tìm dự án của task
    const taskProject = project.find((p) => p._id === t.project);
    if (!taskProject) return false;

    // Kiểm tra filter dự án
    if (!filters[taskProject.name]) return false;

    // Kiểm tra filter loại công việc (nếu != "Tất cả")
    if (filters.taskType && filters.taskType !== "Tất cả") {
      if (t.taskCategory !== filters.taskType) {
        return false;
      }
    }

    // Kiểm tra công việc thuộc tháng hiện tại?
    const taskStart = new Date(t.startDate);
    const taskEnd = new Date(t.endDate);
    return (
      (taskStart.getFullYear() === year && taskStart.getMonth() + 1 === month) ||
      (taskEnd.getFullYear() === year && taskEnd.getMonth() + 1 === month)
    );
  });

  // Gom nhóm công việc (task chính) theo từng ngày
  const eventMap = {};
  filteredTasks.forEach((t) => {
    const taskStart = new Date(t.startDate);
    const taskEnd = new Date(t.endDate);

    // Lặp qua từng ngày [startDate -> endDate]
    for (
      let date = new Date(taskStart);
      date <= taskEnd;
      date.setDate(date.getDate() + 1)
    ) {
      if (
        date.getFullYear() === year &&
        date.getMonth() + 1 === month
      ) {
        const day = date.getDate();
        if (!eventMap[day]) eventMap[day] = [];
        eventMap[day].push({
          title: t.name,
          color: "#ffcccb",
          project: project.find((p) => p._id === t.project)?.name || "Unknown",
          subTask: t.subTask || [],
          checkerDone: t.checkerDone
        });
      }
    }
  });

  /**
   * Khi người dùng click vào một ngày => mở Dialog hiển thị công việc
   */
  const handleDayClick = (day) => {
    if (!day) return;
    setSelectedDay(day);
    // Lấy danh sách công việc trong ngày
    if (eventMap[day]) {
      setSelectedTasks(eventMap[day]);
    } else {
      setSelectedTasks([]);
    }
    setOpenDialog(true);
  };

  /**
   * Đóng dialog
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedDay(null);
    setSelectedTasks([]);
  };

  /**
   * Khi di chuột vào / ra khỏi một dayCell
   */
  const handleMouseEnter = (day) => {
    setHoveredDay(day);
  };

  const handleMouseLeave = () => {
    setHoveredDay(null);
  };
  console.log(selectedTasks);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Thanh điều hướng tháng */}
      <div
        style={{
          height: "max-content",
          display: "flex",
          alignItems: "center",
          paddingBottom: "20px",
          justifyContent: "center",
          gap: 18,
          borderBottom: "thin solid var(--background_1)",
        }}
      >
        <button onClick={onPrevMonth} style={navButtonStyle}>
          {"<"}
        </button>
        <h2 className="text_2" style={{ margin: "0 10px" }}>
          Tháng {month} năm {year}
        </h2>
        <button onClick={onNextMonth} style={navButtonStyle}>
          {">"}
        </button>
      </div>

      {/* Hiển thị lịch */}
      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          borderTop: "1px solid #ddd",
          borderLeft: "1px solid #ddd",
          borderRadius: 3,
          flex: 1,
          overflow: "hidden",
          overflowY: "auto",
        }}
        className="Wrap_Scroll_n"
      >
        {/* Header các ngày trong tuần */}
        <div style={headerCellStyle}><p className="text_4">Chủ nhật</p></div>
        <div style={headerCellStyle}><p className="text_4">Thứ 2</p></div>
        <div style={headerCellStyle}><p className="text_4">Thứ 3</p></div>
        <div style={headerCellStyle}><p className="text_4">Thứ 4</p></div>
        <div style={headerCellStyle}><p className="text_4">Thứ 5</p></div>
        <div style={headerCellStyle}><p className="text_4">Thứ 6</p></div>
        <div style={headerCellStyle}><p className="text_4">Thứ 7</p></div>


        {/* Body: 6 tuần x 7 ngày */}
        {weeks.map((week, widx) =>
          week.map((day, didx) => (
            <div
              key={`${widx}-${didx}`}
              style={{
                ...dayCellStyle,
                // Nếu day = hoveredDay => đổi màu (hover effect)
                backgroundColor: day && day === hoveredDay ? "#f0f8ff" : "transparent",
                cursor: day ? "pointer" : "default",
              }}
              onMouseEnter={() => day && handleMouseEnter(day)}
              onMouseLeave={handleMouseLeave}
              onClick={() => handleDayClick(day)}
            >
              {day && (
                <div style={{ padding: "5px", position: "relative" }}>
                  <span style={{ fontWeight: "bold", fontSize: "12px" }}>
                    {day}
                  </span>
                  {/* Hiển thị công việc trong ngày (chỉ là task chính) */}
                  {eventMap[day]?.slice(0, 2).map((ev, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: ev.color,
                        color: "#000",
                        padding: "3px 6px",
                        borderRadius: "4px",
                        marginTop: "2px",
                        fontSize: "12px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {ev.title}
                    </div>
                  ))}
                  {/* Nếu có nhiều hơn 2 công việc */}
                  {eventMap[day] && eventMap[day].length > 2 && (
                    <div
                      style={{
                        backgroundColor: "#e6e6e6",
                        color: "#000",
                        padding: "3px 6px",
                        borderRadius: "4px",
                        marginTop: "5px",
                        fontSize: "12px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      +{eventMap[day].length - 2} more
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Dialog hiển thị chi tiết công việc (task chính + subTask) */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
        <div className="Title_Popup" style={{ padding: 16, borderBottom: 'thin solid var(--background_1)' }}>
          Công việc ngày {selectedDay}
        </div>
        <DialogContent dividers className="Wrap_Scroll_n" style={{ background: 'var(--background)' }}>
          {selectedTasks.length === 0 ? (
            <p>Không có công việc nào</p>
          ) : (
            selectedTasks.map((taskItem, idx) => (
              <Accordion key={idx} sx={{ marginBottom: 1 }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls={`panel-content-${idx}`}
                  id={`panel-header-${idx}`}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: '12px' }}>
                    <p className="text_3" >
                      {taskItem.title.length > 200
                        ? `${taskItem.title.substring(0, 200)}...`
                        : taskItem.title} ({taskItem.project})
                    </p>
                    <span
                      style={{
                        backgroundColor: taskItem.checkerDone ? "#28a745" : "red",
                        color: "#fff",
                        borderRadius: "16px",
                        padding: '3px 5px',
                        fontSize: "13px",
                        height: 'max-content',
                        display: 'flex',
                        alignItems: 'center',
                        paddingRight: 8,
                        gap: 3
                      }}
                    >
                      {taskItem.checkerDone ? <><CheckCircleRoundedIcon sx={{ fontSize: 18 }} />Đã duyệt</> :
                        <><CancelRoundedIcon sx={{ fontSize: 19, color: 'white' }} />Chưa duyệt</>}
                    </span>
                  </div>
                </AccordionSummary>

                <AccordionDetails>
                  <Link href={`https://drive.google.com/drive/folders/${taskItem.linkDrive}`} target="_blank">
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
                  <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px", marginTop: 16 }}>
                    {taskItem.subTask && taskItem.subTask.length > 0 ? (
                      taskItem.subTask.map((subTask, sIdx) => (
                        <div key={sIdx} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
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
                              {subTask.taskCategory.name}
                            </span>
                            <span
                              style={{
                                backgroundColor: subTask.checkdone === true && subTask.done === true
                                  ? "#28a745" : subTask.checkdone === false && subTask.done === false
                                    ? "var(--main)" : "#dbc200",
                                color: "#fff",
                                borderRadius: "8px",
                                padding: "2px 8px",
                                fontSize: "12px",
                              }}
                            >
                              {subTask.checkdone === true && subTask.done === true
                                ? "Hoàn thành"
                                : subTask.checkdone === false && subTask.done === false
                                  ? "Đang thực hiện"
                                  : "Chờ duyệt"}
                            </span>
                          </div>

                          {/* Thông tin chi tiết subTask */}
                          <div style={{ fontSize: "14px", color: "#777", marginBottom: 3 }}>
                            Ngày bắt đầu: {formatDateToDDMMYYYY(subTask.startDate)}
                          </div>
                          <div style={{ fontSize: "14px" }}>
                            Người thực hiện: {subTask.doer.name}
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

// Style cho header (các thứ 2->CN)
const headerCellStyle = {
  borderRight: "1px solid #ddd",
  borderBottom: "1px solid #ddd",
  padding: "5px",
  textAlign: "center",
  fontWeight: "bold",
  fontSize: "14px",
  background: "#f9f9f9",
};

// Style cho mỗi ô ngày
const dayCellStyle = {
  borderRight: "1px solid #ddd",
  borderBottom: "1px solid #ddd",
  minHeight: "100px",
  overflow: "hidden",
};

const navButtonStyle = {
  border: "1px solid #ccc",
  background: "#fff",
  marginRight: "5px",
  cursor: "pointer",
  padding: "5px 10px",
  borderRadius: "4px",
};
