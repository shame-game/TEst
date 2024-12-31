"use client";
import React from "react";
import { MenuItem, Select, FormControl, InputLabel } from "@mui/material";
function generateCalendarDays(year, month) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push('');
  }
  for (let d = 1; d <= lastDate; d++) {
    days.push(d);
  }
  return days;
}

export default function Calendar_Project({ year, month, filters, onFilterChange, events, type }) {
  const days = generateCalendarDays(year, month);

  // Lấy danh sách dự án (không lặp tên)
  const project = Array.from(
    new Map(events.map((item) => [item.name, item])).values()
  );

  const today = new Date();
  const dayOfMonth = today.getDate();

  return (
    <div style={{ width: '250px', borderRight: '1px solid #ddd', padding: '20px' }}>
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
        style={{ padding: '8px 0 16px 0', borderTop: 'thin solid var(--background_1)', marginTop: 16 }}
      >
        Tháng {month} {year}
      </p>

      {/* Lịch mini */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '5px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#555',
          margin: '16px 0',

        }}
      >
        <div>Sun</div><div>Mon</div><div>Tue</div>
        <div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
        {days.map((day, idx) => (
          <div
            key={idx}
            style={{
              padding: '5px',
              borderRadius: '4px',
              backgroundColor: day === dayOfMonth ? '#ececff' : 'transparent',
              color: day === dayOfMonth ? '#6C63FF' : '#000',
            }}
          >
            {day ? day : ''}
          </div>
        ))}
      </div>

      {/* Filter dự án */}
      <p
        className="text_3"
        style={{ padding: '8px 0 16px 0', borderTop: 'thin solid var(--background_1)' }}
      >
        Danh sách dự án
      </p>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          fontSize: '14px',
        }}
      >
        {/* Chọn tất cả dự án */}
        <label style={{ display: 'flex', gap: 8 }} className="custom-checkbox">
          <input
            type="checkbox"
            checked={filters.viewAll}
            onChange={(e) => onFilterChange('viewAll', e.target.checked)}
          />
          <span
            className="checkmark"
            style={{ borderColor: `var(--main)`, backgroundColor: `var(--main)` }}
          ></span>
          <p className="text_4_m">Tất cả</p>
        </label>

        {/* Duyệt qua từng dự án */}
        {project.map((t, index) => (
          <label
            key={index}
            style={{ display: 'flex', gap: 8 }}
            className="custom-checkbox"
          >
            <input
              type="checkbox"
              checked={filters[t.name]}
              onChange={(e) => onFilterChange(t.name, e.target.checked)}
            />
            <span
              className="checkmark"
              style={{ borderColor: `var(--main)`, backgroundColor: `var(--main)` }}
            ></span>
            <p className="text_4_m">{t.name}</p>
          </label>
        ))}
      </div>
    </div>
  );
}
