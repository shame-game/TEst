"use client";
import { formatDateToDDMMYYYY } from "@/app/function";
import React from "react";
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import EmailIcon from '@mui/icons-material/Email';
import LibraryAddCheckRoundedIcon from '@mui/icons-material/LibraryAddCheckRounded';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import Link from "next/link";

export default function Check({ tasks }) {
  // Lọc các công việc chính và phụ dựa trên điều kiện
  const mainTasks = tasks.filter((task) => !task.checkerDone);
  const subTasks = tasks
    .flatMap((task) => task.subTask)
    .filter((subTask) => !subTask.checkdone);

  return (
    <section
      style={{
        backgroundColor: "#fff",
        borderRadius: "8px",
        padding: 24,
        border: "thin solid var(--background_1)",
      }}
    >
      <h2 className="text_2" style={{ marginBottom: 16 }}>  Danh sách công việc chờ duyệt thực hiện({mainTasks.length + subTasks.length} công việc) </h2>
      <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px" }}>
        {mainTasks.map((task) => (
          <div key={task._id} style={{ marginBottom: "15px", padding: 6, display: 'flex', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: "5px", }} >
                <span
                  style={{
                    backgroundColor: "#007bff",
                    color: "#fff",
                    borderRadius: "8px",
                    padding: "2px 8px",
                    fontSize: "12px",
                    marginRight: "8px",
                  }}
                >
                  Chính
                </span>
                <strong>{task.name}</strong>
              </div>
              <div style={{ fontSize: "14px", color: "#777" }}>
                {formatDateToDDMMYYYY(task.startDate)}
              </div>
              <div className="text_4_m"> Trạng thái: Chưa được duyệt</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Tooltip title="Được duyệt" onClick={() => checkerDone()}>
                <IconButton size="small" sx={{ p: .8 }}>
                  <LibraryAddCheckRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Drive">
                <IconButton size="small" sx={{ p: .8 }}>
                  <FolderRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Gửi thông báo">
                <IconButton size="small" sx={{ p: .8 }}>
                  <EmailIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </div>
          </div>
        ))}
      </div>
      <h2 className="text_2" style={{ marginBottom: 16 }}>  Danh sách công việc chờ duyệt hoàn thành ({mainTasks.length + subTasks.length} công việc) </h2>
      <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px" }}>
        {subTasks.map((subTask) => (
          <div key={subTask._id} style={{ marginBottom: "15px", padding: 6, display: 'flex', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "5px",
                }}
              >
                <span style={{ backgroundColor: "#28a745", color: "#fff", borderRadius: "8px", padding: "2px 8px", fontSize: "12px", marginRight: "8px" }}>
                  {subTask.taskCategory.name}
                </span>
                <strong>{subTask.name}</strong>
              </div>
              <div style={{ fontSize: "14px", color: "#777", marginBottom: 3 }}>Ngày bắt đầu: {formatDateToDDMMYYYY(subTask.startDate)} </div>
              <div className="text_4" > Người thực hiện: {subTask.doer.name} </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Tooltip title="Duyệt" onClick={() => checkerDone()}>
                <IconButton size="small" sx={{ p: .8 }}>
                  <LibraryAddCheckRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Drive">
                <IconButton size="small" sx={{ p: .8 }}>
                  <FolderRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Gửi thông báo">
                <IconButton size="small" sx={{ p: .8 }}>
                  <EmailIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <div style={{ height: '100%', width: '2px', background: 'red' }}></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
