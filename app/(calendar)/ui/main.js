"use client";
import { useState } from "react";
import Calendar_Project from "./left";
import Calendar_Main from "./right";

export default function Calendar_Wrap({
  initialYear,
  initialMonth,
  task,        // Mảng task
  project,     // Mảng tên dự án (chuỗi): ["Phim trường Lạc Hồng", "AIR 2025", ...]
  type,
  users        // Mảng loại công việc (Array of objects: [{_id, name}, ...])
}) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);

  // Tạo state filters, mặc định "viewAll = true" và mỗi project = true
  const [filters, setFilters] = useState(() => ({
    viewAll: true,
    ...Object.fromEntries(project.map((pName) => [pName, true])),
    taskType: "Tất cả", // Nếu muốn mặc định là "Tất cả"
  }));

  // Thay đổi filter
  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => {
      if (filterName === "viewAll") {
        // Người dùng click "Tất cả"
        const updatedFilters = { viewAll: value };
        project.forEach((pName) => {
          updatedFilters[pName] = value;
        });
        return updatedFilters;
      } else {
        // Bật/tắt từng project hoặc thay đổi taskType
        const updatedFilters = {
          ...prev,
          [filterName]: value,
        };

        // Cập nhật viewAll: nếu tất cả project trong mảng đều đang true -> viewAll=true
        if (filterName !== "taskType") {
          updatedFilters.viewAll = project.every((pName) =>
            pName === filterName ? value : prev[pName]
          );
        }
        return updatedFilters;
      }
    });
  };

  const handlePrevMonth = () => {
    let newMonth = month - 1;
    let newYear = year;
    if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    setYear(newYear);
    setMonth(newMonth);
  };

  const handleNextMonth = () => {
    let newMonth = month + 1;
    let newYear = year;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    }
    setYear(newYear);
    setMonth(newMonth);
  };

  return (
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      {/* Bên trái: hiển thị mini calendar + filter */}
      <Calendar_Project
        year={year}
        month={month}
        filters={filters}
        onFilterChange={handleFilterChange}
        events={task}  // truyền toàn bộ task vào, để hiển thị mini calendar (nếu cần dùng sau)
        project={project}
        type={type}
      />

      {/* Bên phải: hiển thị lịch chính */}
      <div style={{ flex: 1, padding: "20px" }}>
        <Calendar_Main
          year={year}
          month={month}
          filters={filters}
          project={project} // mảng chuỗi tên dự án
          task={task}       // mảng công việc
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          users={users}
        />
      </div>
    </div>
  );
}
