"use client";
import { useState } from "react";
import { formatDateToDDMMYYYY, getFtoF } from "@/function";
import {
  Dialog,
  DialogContent,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from "@mui/material";

import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import Link from "next/link";
import InfoIcon from "@mui/icons-material/Info";

/** 
 * Tạo ma trận 6 tuần x 7 ngày cho tháng (year, month)
 */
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
  filters,
  project,    // mảng chuỗi tên dự án
  task,       // mảng công việc (task)
  onPrevMonth,
  onNextMonth,
  users
}) {
  // Tạo 6 tuần x 7 ô
  const weeks = getMonthMatrix(year, month);

  // State lưu hover day
  const [hoveredDay, setHoveredDay] = useState(null);

  // State để mở/đóng dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedTasks, setSelectedTasks] = useState([]);

  // Dialog xem chi tiết subTask
  const [openSubtaskDialog, setOpenSubtaskDialog] = useState(false);
  const [selectedSubtask, setSelectedSubtask] = useState(null);
  const [selectedParentDetails, setSelectedParentDetails] = useState({
    projectName: "",
    linkDrive: "",
  });

  // Khi user click vào 1 subTask => mở pop-up hiển thị detail
  const handleSubtaskClick = (subTask, parentTask) => {
    setSelectedSubtask(subTask);
    setSelectedParentDetails({
      projectName: parentTask.project?.name || "",
      linkDrive: parentTask.linkDrive || "",
    });
    setOpenSubtaskDialog(true);
  };

  /**
   * Lọc task chính dựa trên filters và thời gian
   *  - filters[pName] => true/false
   *  - filters.taskType => "Tất cả" hoặc id cụ thể
   */
  const filteredTasks = task.filter((t) => {
    // Tên dự án của task
    const projectName = t.project?.name;
    if (!projectName) return false;

    // Check filter dự án
    if (!filters[projectName]) return false;

    // Check filter loại công việc
    if (filters.taskType && filters.taskType !== "Tất cả") {
      // Lưu ý t.taskCategory là _id (VD: "67624c5d773c70dff71750ee")
      if (t.taskCategory !== filters.taskType) {
        return false;
      }
    }

    // Check thời gian task: nếu (startDate hoặc endDate) nằm trong tháng/year hiện tại
    const taskStart = new Date(t.startDate);
    const taskEnd = new Date(t.endDate);
    const inCurrentMonth =
      (taskStart.getFullYear() === year && taskStart.getMonth() + 1 === month) ||
      (taskEnd.getFullYear() === year && taskEnd.getMonth() + 1 === month);

    return inCurrentMonth;
  });

  /**
   * Gom nhóm task chính theo từng ngày để hiển thị
   * Mỗi ô ngày có thể chứa nhiều task
   */
  const eventMap = {};
  filteredTasks.forEach((t) => {
    const start = new Date(t.startDate);
    const end = new Date(t.endDate);

    // Lặp từng ngày [start -> end]
    for (
      let d = new Date(start);
      d <= end;
      d.setDate(d.getDate() + 1)
    ) {
      // Thuộc tháng/year hiện tại?
      if (
        d.getFullYear() === year &&
        d.getMonth() + 1 === month
      ) {
        const day = d.getDate();
        if (!eventMap[day]) eventMap[day] = [];
        eventMap[day].push({
          title: t.name,
          color: "#ffcccb",
          project: t.project?.name || "Unknown",
          subTask: t.subTask || [],
          checkerDone: t.checkerDone,
          linkDrive: t.linkDrive,
        });
      }
    }
  });

  // Khi user click vào 1 ô ngày => mở dialog xem chi tiết
  const handleDayClick = (day) => {
    if (!day) return;
    setSelectedDay(day);
    if (eventMap[day]) {
      setSelectedTasks(eventMap[day]);
    } else {
      setSelectedTasks([]);
    }
    setOpenDialog(true);
  };

  // Đóng dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedDay(null);
    setSelectedTasks([]);
  };

  // Hover ra/vào
  const handleMouseEnter = (day) => {
    setHoveredDay(day);
  };
  const handleMouseLeave = () => {
    setHoveredDay(null);
  };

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

      {/* Lưới calendar */}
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
        {/* Header các thứ */}
        <div style={headerCellStyle}>
          <p className="text_4">Chủ nhật</p>
        </div>
        <div style={headerCellStyle}>
          <p className="text_4">Thứ 2</p>
        </div>
        <div style={headerCellStyle}>
          <p className="text_4">Thứ 3</p>
        </div>
        <div style={headerCellStyle}>
          <p className="text_4">Thứ 4</p>
        </div>
        <div style={headerCellStyle}>
          <p className="text_4">Thứ 5</p>
        </div>
        <div style={headerCellStyle}>
          <p className="text_4">Thứ 6</p>
        </div>
        <div style={headerCellStyle}>
          <p className="text_4">Thứ 7</p>
        </div>

        {/* 6 tuần x 7 cột ngày */}
        {weeks.map((week, wIdx) =>
          week.map((day, dIdx) => {
            const isHovered = day && day === hoveredDay;
            const dayEvents = eventMap[day] || [];
            return (
              <div
                key={`${wIdx}-${dIdx}`}
                style={{
                  ...dayCellStyle,
                  backgroundColor: isHovered ? "#f0f8ff" : "transparent",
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
                    {/* Hiện tối đa 2 công việc */}
                    {dayEvents.slice(0, 2).map((ev, idx) => (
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

                    {/* Nếu có hơn 2 công việc trong ngày */}
                    {dayEvents.length > 2 && (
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
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Dialog hiển thị task trong ngày */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="md"
      >
        <div
          className="Title_Popup"
          style={{ padding: 16, borderBottom: "thin solid var(--background_1)" }}
        >
          Công việc ngày {selectedDay}
        </div>
        <DialogContent
          dividers
          className="Wrap_Scroll_n"
          style={{ background: "var(--background)" }}
        >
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
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <p className="text_3">
                      {taskItem.title.length > 200
                        ? taskItem.title.substring(0, 200) + "..."
                        : taskItem.title}{" "}
                      ({taskItem.project})
                    </p>
                    {/* Trạng thái duyệt */}
                    <span
                      style={{
                        backgroundColor: taskItem.checkerDone ? "#28a745" : "red",
                        color: "#fff",
                        borderRadius: "16px",
                        padding: "3px 5px",
                        fontSize: "13px",
                        height: "max-content",
                        display: "flex",
                        alignItems: "center",
                        paddingRight: 8,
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
                          <CancelRoundedIcon
                            sx={{ fontSize: 19, color: "white" }}
                          />
                          Chưa duyệt
                        </>
                      )}
                    </span>
                  </div>
                </AccordionSummary>

                <AccordionDetails>
                  {/* Link drive công việc chính */}
                  <Link
                    href={`https://drive.google.com/drive/folders/${taskItem.linkDrive}`}
                    target="_blank"
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: 16,
                        padding: 12,
                        border: "thin solid var(--border)",
                        borderRadius: 3,
                        background: "white",
                        width: "calc(100% - 24px)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: 0.5,
                        }}
                      >
                        <img
                          src="https://assets.minimals.cc/public/assets/icons/apps/ic-app-drive.svg"
                          alt="drive-icon"
                          loading="lazy"
                        />
                        <div>Tài nguyên công việc</div>
                      </div>
                    </div>
                  </Link>

                  {/* Danh sách subTask */}
                  <div
                    style={{
                      borderLeft: "2px solid #ccc",
                      paddingLeft: "10px",
                      marginTop: 16,
                    }}
                  >
                    {taskItem.subTask && taskItem.subTask.length > 0 ? (
                      taskItem.subTask.map((subTask, sIdx) => (
                        <div key={sIdx} style={{ padding: "8px 0" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <p className="text_3">{subTask.name}</p>
                            {/* Nút xem chi tiết subTask */}
                            <div
                              style={{
                                cursor: "pointer",
                              }}
                              onClick={() => handleSubtaskClick(subTask, taskItem)}
                            >
                              <IconButton size="small">
                                <InfoIcon style={{ fontSize: "22px" }} />
                              </IconButton>
                            </div>

                            {/* TaskCategory subtask */}
                            <span
                              style={{
                                backgroundColor: "#28a745",
                                color: "#fff",
                                borderRadius: "8px",
                                padding: "2px 8px",
                                fontSize: "12px",
                              }}
                            >
                              {subTask.taskCategory?.name || "Chưa rõ"}
                            </span>

                            {/* Trạng thái hoàn thành subtask */}
                            <span
                              style={{
                                backgroundColor:
                                  subTask.checkdone === true && subTask.done === true
                                    ? "#28a745"
                                    : subTask.checkdone === false && subTask.done === false
                                      ? "var(--main)"
                                      : "#dbc200",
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
                          <div
                            style={{
                              fontSize: "14px",
                              color: "#777",
                              paddingBottom: 5,
                            }}
                          >
                            Ngày bắt đầu: {formatDateToDDMMYYYY(subTask.startDate)}
                          </div>
                          <div className="text_4">
                            Người thực hiện: {getFtoF(subTask.doer, users, '_id')[0].Name || "Lỗi hiển thị"}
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

      {/* Dialog hiển thị chi tiết subTask */}
      <Dialog
        open={openSubtaskDialog}
        onClose={() => setOpenSubtaskDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        {selectedSubtask && (
          <Task_Detailsb
            data={selectedSubtask}
            projectName={selectedParentDetails.projectName}
            linkdrive={selectedParentDetails.linkDrive}
          />
        )}
      </Dialog>
    </div>
  );
}

// Component hiển thị chi tiết subTask
export function Task_Detailsb({ data, projectName, linkdrive }) {
  return (
    <>
      <div
        className="Title_Popup"
        style={{ padding: 16, borderBottom: "thin solid var(--background_1)" }}
      >
        Chi tiết công việc
      </div>
      <DialogContent dividers style={{ background: "var(--background)" }}>
        <div style={{ marginBottom: 12 }}>
          <p className="Title_Popup" style={{ padding: "4px 0 12px 0" }}>
            Thông tin
          </p>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexDirection: "column",
              padding: 12,
              border: "thin solid var(--background_1)",
              borderRadius: 3,
              background: "white",
            }}
          >
            <div>
              <span
                className="text_3"
                style={{ fontWeight: 500, marginRight: 6 }}
              >
                Công việc:
              </span>
              <span> {data.name}</span>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Loại công việc:
              </p>
              {data.taskCategory?.name || "Chưa rõ"}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Thời gian thực hiện:
              </p>
              {data.startDate === data.endDate
                ? data.startDate
                : `${data.startDate} - ${data.endDate}`}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Trạng thái hoàn thành:
              </p>
              {data.doerDone ? "Hoàn thành" : "Chưa hoàn thành"}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <p className="text_3" style={{ fontWeight: 500 }}>
                Ghi chú:
              </p>{" "}
              {data.notes || ""}
            </div>
          </div>
        </div>

        <p className="Title_Popup" style={{ padding: "12px 0 12px 0" }}>
          Chi tiết công việc
        </p>
        <div
          style={{
            display: "flex",
            gap: 8,
            flexDirection: "column",
            padding: 12,
            border: "thin solid var(--background_1)",
            borderRadius: 3,
            background: "white",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <div className="text_3" style={{ fontWeight: 500 }}>
              Chi tiết công việc:
              <div
                style={{
                  whiteSpace: "pre-wrap",
                  wordWrap: "break-word",
                  width: "100%",
                  overflowWrap: "break-word",
                  padding: "10px 0",
                  lineHeight: "1.5",
                }}
              >
                {data.detail || ""}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </>
  );
}

// Một số style phụ trợ
const headerCellStyle = {
  borderRight: "1px solid #ddd",
  borderBottom: "1px solid #ddd",
  padding: "5px",
  textAlign: "center",
  fontWeight: "bold",
  fontSize: "14px",
  background: "#f9f9f9",
};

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
