"use client";

import React from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
} from "chart.js";

// Đăng ký các component cần thiết cho chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function HomePage() {
  // *** 1. Thông tin chung dự án (Header) ***
  const projectInfo = {
    name: "Dự Án Website Thương Mại Điện Tử",
    description: "Xây dựng website bán hàng với đầy đủ tính năng.",
    status: "Đang tiến hành", // "Đang tiến hành", "Hoàn thành", "Trì hoãn"
    manager: "Nguyễn Văn A",
  };

  // *** 2. Bảng tiến độ (Progress Overview) ***
  const progressPercentage = 60; // giả sử dự án đã hoàn thành 60%

  const milestones = [
    {
      name: "Phân tích yêu cầu",
      status: "Hoàn thành", // "Chưa bắt đầu", "Đang thực hiện", "Hoàn thành"
      startDate: "2024-12-01",
      endDate: "2024-12-05",
    },
    {
      name: "Thiết kế giao diện",
      status: "Đang thực hiện",
      startDate: "2024-12-06",
      endDate: "2024-12-15",
    },
    {
      name: "Phát triển tính năng",
      status: "Chưa bắt đầu",
      startDate: "2024-12-16",
      endDate: "2024-12-31",
    },
  ];

  // *** 3. Hoạt động chính (Activity / Timeline) ***
  const activities = [
    {
      task: "Thu thập yêu cầu khách hàng",
      date: "2024-12-01",
      status: "Hoàn thành",
    },
    {
      task: "Phác thảo wireframe",
      date: "2024-12-03",
      status: "Hoàn thành",
    },
    {
      task: "Thiết kế hi-fi prototype",
      date: "2024-12-10",
      status: "Đang thực hiện",
    },
    {
      task: "Code tính năng giỏ hàng",
      date: "2024-12-17",
      status: "Chưa bắt đầu",
    },
  ];

  // *** 4. Bảng thành viên (Team Members) + Biểu đồ ***
  // Pie Chart thể hiện % công việc (đã hoàn thành, đang thực hiện, chưa bắt đầu)
  const pieData = {
    labels: ["Đã hoàn thành", "Đang thực hiện", "Chưa bắt đầu"],
    datasets: [
      {
        label: "% Công Việc",
        data: [40, 30, 30], // ví dụ tạm
        backgroundColor: ["#4CAF50", "#FF9800", "#F44336"], // xanh, cam, đỏ
      },
    ],
  };

  // Bar Chart thể hiện khối lượng công việc của từng thành viên
  const barData = {
    labels: ["Nguyễn Văn A", "Trần Thị B", "Lê Văn C", "Phạm Thị D"],
    datasets: [
      {
        label: "Số Task",
        data: [5, 7, 3, 4], // giả sử
        backgroundColor: "#2196F3",
      },
    ],
  };

  // *** 5. Thông Báo và Cảnh Báo ***
  const notifications = [
    {
      message: "Công việc 'Thiết kế giao diện' đang bị trễ so với kế hoạch!",
      type: "warning", // warning -> màu cam, danger -> màu đỏ, info -> màu xanh
    },
    {
      message: "Deadline cho 'Phát triển tính năng' là 2024-12-31.",
      type: "info",
    },
    {
      message: "Nhiệm vụ 'Thiết kế hi-fi prototype' là ưu tiên cao.",
      type: "danger",
    },
  ];

  // Hàm phụ trợ để lên style màu cho milestone status, activity status...
  const getStatusColor = (status) => {
    switch (status) {
      case "Hoàn thành":
        return "#4CAF50"; // xanh
      case "Đang thực hiện":
        return "#FF9800"; // cam
      case "Trì hoãn":
        return "#F44336"; // đỏ
      case "Chưa bắt đầu":
        return "#9E9E9E"; // xám
      default:
        return "#000";
    }
  };

  return (
    <div
      style={{
        width: '100%',
        margin: "0 auto",
      }}
    >
      {/* *** Header Section *** */}
      <section
        style={{
          backgroundColor: "#fff",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "20px",
          border: '1px solid var(--background_1)',
        }}
      >
        <h1 style={{ margin: "0 0 10px" }}>{projectInfo.name}</h1>
        <p style={{ margin: "0 0 10px" }}>{projectInfo.description}</p>
        <p style={{ margin: "0 0 5px" }}>
          <strong>Trạng thái: </strong>
          <span
            style={{
              color:
                projectInfo.status === "Đang tiến hành"
                  ? "#FF9800"
                  : projectInfo.status === "Hoàn thành"
                    ? "#4CAF50"
                    : "#F44336",
            }}
          >
            {projectInfo.status}
          </span>
        </p>
        <p style={{ margin: 0 }}>
          <strong>Quản lý dự án: </strong>
          {projectInfo.manager}
        </p>
      </section>

      {/* *** Progress Overview *** */}
      <section
        style={{
          backgroundColor: "#fff",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "20px",
          boxShadow: "0 0 5px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Tiến Độ Dự Án</h2>
        {/* Thanh progress bar */}
        <div
          style={{
            backgroundColor: "#ddd",
            borderRadius: "5px",
            overflow: "hidden",
            margin: "10px 0",
            width: "100%",
            height: "10px",
          }}
        >
          <div
            style={{
              width: `${progressPercentage}%`,
              backgroundColor: "#4CAF50",
              height: "100%",
              transition: "width 0.3s ease",
            }}
          ></div>
        </div>
        <p>{progressPercentage}% hoàn thành</p>

        {/* Danh sách milestones */}
        <ul style={{ paddingLeft: "20px" }}>
          {milestones.map((milestone, index) => (
            <li key={index} style={{ marginBottom: "8px" }}>
              <strong>{milestone.name}</strong> -{" "}
              <span
                style={{
                  color: getStatusColor(milestone.status),
                  fontWeight: "bold",
                }}
              >
                {milestone.status}
              </span>{" "}
              (Từ {milestone.startDate} đến {milestone.endDate})
            </li>
          ))}
        </ul>
      </section>

      {/* *** Activity Timeline *** */}
      <section
        style={{
          backgroundColor: "#fff",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "20px",
          boxShadow: "0 0 5px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Hoạt Động Chính</h2>
        <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px" }}>
          {activities.map((act, idx) => (
            <div key={idx} style={{ marginBottom: "15px" }}>
              <div
                style={{
                  color: getStatusColor(act.status),
                  fontWeight: "bold",
                }}
              >
                {act.task}
              </div>
              <div style={{ fontSize: "14px", color: "#777" }}>
                Ngày: {act.date}
              </div>
              <div
                style={{
                  fontSize: "14px",
                  color: getStatusColor(act.status),
                }}
              >
                Trạng thái: {act.status}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* *** Team Members + Biểu đồ *** */}
      <section
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        {/* Biểu đồ tròn Pie Chart */}
        <div
          style={{
            flex: "1 1 300px",
            backgroundColor: "#fff",
            borderRadius: "8px",
            padding: "20px",
            boxShadow: "0 0 5px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Tổng Quan Công Việc</h2>
          <Pie data={pieData} />
        </div>

        {/* Biểu đồ cột Bar Chart */}
        <div
          style={{
            flex: "1 1 300px",
            backgroundColor: "#fff",
            borderRadius: "8px",
            padding: "20px",
            boxShadow: "0 0 5px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Khối Lượng Nhiệm Vụ</h2>
          <Bar data={barData} />
        </div>
      </section>

      {/* *** Alerts / Notifications *** */}
      <section
        style={{
          backgroundColor: "#fff",
          borderRadius: "8px",
          padding: "20px",
          boxShadow: "0 0 5px rgba(0,0,0,0.1)",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Thông Báo & Cảnh Báo</h2>
        <ul style={{ paddingLeft: "20px" }}>
          {notifications.map((noti, idx) => {
            let color;
            switch (noti.type) {
              case "warning":
                color = "#FF9800"; // cam
                break;
              case "danger":
                color = "#F44336"; // đỏ
                break;
              case "info":
              default:
                color = "#2196F3"; // xanh
                break;
            }
            return (
              <li key={idx} style={{ marginBottom: "8px", color }}>
                {noti.message}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
