"use client";
import React from "react";
import { MenuItem, Select, FormControl, InputLabel } from "@mui/material";

// Hàm generateCalendarDays để sinh ra mảng ngày (giống như mini-lịch)
function generateCalendarDays(year, month) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();

  const days = [];
  // Đẩy các ô trống trước ngày đầu tháng (nếu firstDay > 0)
  for (let i = 0; i < firstDay; i++) {
    days.push("");
  }
  for (let d = 1; d <= lastDate; d++) {
    days.push(d);
  }
  return days;
}

export default function Calendar_Project({
  year,
  month,
  filters,
  onFilterChange,
  events,    // = task
  project,   // mảng chuỗi tên dự án
  type       // mảng loại công việc
}) {
  const days = generateCalendarDays(year, month);

  // Tính "today" để highlight ngày hiện tại ở mini calendar
  const today = new Date();
  const isThisMonth =
    today.getFullYear() === year && today.getMonth() + 1 === month;
  const dayOfMonth = isThisMonth ? today.getDate() : null;

  return (
    <div
      style={{
        width: "250px",
        borderRight: "1px solid #ddd",
        padding: "20px",
        overflow: "hidden",
        overflowY: "auto",
      }}
      className="Wrap_Scroll"
    >
      {/* Chọn loại công việc (taskCategory) */}
      <div>
        <FormControl fullWidth style={{ marginTop: "16px" }} size="small">
          <InputLabel id="task-type-label">Loại công việc</InputLabel>
          <Select
            labelId="task-type-label"
            value={filters.taskType || "Tất cả"}
            onChange={(e) => onFilterChange("taskType", e.target.value)}
            label="Loại công việc"
            style={{ width: "100%" }}
          >
            <MenuItem value="Tất cả">Tất cả loại công việc</MenuItem>
            {type &&
              type.map((item) => (
                <MenuItem key={item._id} value={item._id}>
                  {item.name}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
      </div>

      <p
        className="text_3"
        style={{
          padding: "8px 0 16px 0",
          borderTop: "thin solid var(--background_1)",
          marginTop: 16,
        }}
      >
        Tháng {month} {year}
      </p>

      {/* Lịch mini (chỉ hiển thị ngày, highlight ngày hiện tại) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "5px",
          textAlign: "center",
          fontSize: "12px",
          color: "#555",
          margin: "16px 0",
        }}
      >
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>

        {days.map((day, idx) => {
          const isToday = dayOfMonth && day === dayOfMonth;
          return (
            <div
              key={idx}
              style={{
                padding: "5px",
                borderRadius: "4px",
                backgroundColor: isToday ? "#ececff" : "transparent",
                color: isToday ? "#6C63FF" : "#000",
              }}
            >
              {day || ""}
            </div>
          );
        })}
      </div>

      {/* Filter dự án */}
      <p
        className="text_3"
        style={{
          padding: "8px 0 16px 0",
          borderTop: "thin solid var(--background_1)",
        }}
      >
        Danh sách dự án
      </p>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          fontSize: "14px",
        }}
      >
        {/* Chọn/tắt Tất cả */}
        <label style={{ display: "flex", gap: 8 }} className="custom-checkbox">
          <input
            type="checkbox"
            checked={filters.viewAll}
            onChange={(e) => onFilterChange("viewAll", e.target.checked)}
          />
          <span
            className="checkmark"
            style={{ borderColor: "var(--main)", backgroundColor: "var(--main)" }}
          ></span>
          <p className="text_4_m">Tất cả</p>
        </label>

        {/* Duyệt qua các dự án (là mảng chuỗi) */}
        {project.map((pName, index) => (
          <label
            key={index}
            style={{ display: "flex", gap: 8 }}
            className="custom-checkbox"
          >
            <input
              type="checkbox"
              checked={filters[pName]}
              onChange={(e) => onFilterChange(pName, e.target.checked)}
            />
            <span
              className="checkmark"
              style={{ borderColor: "var(--main)", backgroundColor: "var(--main)" }}
            ></span>
            <p className="text_4_m">{pName}</p>
          </label>
        ))}
      </div>
    </div>
  );
}
