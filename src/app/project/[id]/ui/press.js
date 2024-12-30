"use client";
import React from "react";

// Hàm tính màu cho trạng thái
function getStatusColor(status) {
  switch (status) {
    case "Hoàn thành":
      return "#4CAF50"; // xanh lá
    case "Chờ duyệt":
      return "#eec800"; // vàng
    case "Đang thực hiện":
      return "#2196F3"; // xanh dương
    default:
      return "#000";
  }
}

export default function ProgressCard({ subtask }) {
  // Tính toán các giá trị từ `subtask`
  const totalTasks = subtask.length;

  // Phân loại công việc theo trạng thái
  const completedTasks = subtask.filter((task) => task.doerDone).length; // Hoàn thành
  const pendingApprovalTasks = subtask.filter(
    (task) => !task.doerDone && task.done
  ).length; // Chờ duyệt
  const inProgressTasks = subtask.filter(
    (task) => !task.doerDone && !task.done
  ).length; // Đang thực hiện

  // Tính phần trăm từng loại công việc
  const completedPercent = totalTasks
    ? (completedTasks / totalTasks) * 100
    : 0;
  const pendingPercent = totalTasks
    ? (pendingApprovalTasks / totalTasks) * 100
    : 0;
  const inProgressPercent = totalTasks
    ? (inProgressTasks / totalTasks) * 100
    : 0;

  return (
    <div
      style={{
        backgroundColor: "#fff",
        borderRadius: "8px",
        padding: 24,
        marginBottom: "20px",
        border: "thin solid var(--background_1)",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Tiêu đề */}
      <p className="text_2" style={{ marginBottom: 12 }}>
        Thống Kê Công Việc
      </p>

      {/* Thống kê công việc */}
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

      {/* Thanh tiến độ (Stacked Bar) */}
      <div
        style={{
          position: "relative",
          height: "10px",
          width: "100%",
          backgroundColor: "white",
          borderRadius: "12px",
          overflow: "hidden",
          marginBottom: "10px",
        }}
      >
        {/* Hoàn thành */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${completedPercent}%`,
            backgroundColor: "#4CAF50",
            transition: "width 0.3s ease",
          }}
        />
        {/* Chờ duyệt */}
        <div
          style={{
            position: "absolute",
            left: `${completedPercent}%`,
            top: 0,
            bottom: 0,
            width: `${pendingPercent}%`,
            backgroundColor: "#eec800",
            transition: "width 0.3s ease",
          }}
        />
        {/* Đang thực hiện */}
        <div
          style={{
            position: "absolute",
            left: `${completedPercent + pendingPercent}%`,
            top: 0,
            bottom: 0,
            width: `${inProgressPercent}%`,
            backgroundColor: "#f1f1f1",
            transition: "width 0.3s ease",
          }}
        />
      </div>
      <p style={{ margin: 0 }}>
        <strong>{Math.round(completedPercent)}%</strong> tiến độ hoàn thành
      </p>
    </div>
  );
}

// Một số style tái sử dụng
const infoBoxStyle = (bgColor) => ({
  backgroundColor: bgColor,
  color: "#fff",
  padding: "10px 15px",
  borderRadius: "8px",
  flex: "1 1 100px",
  textAlign: "center",
  minWidth: "120px",
});

const infoBoxTitle = {
  fontSize: "0.9rem",
  fontWeight: "bold",
  marginBottom: "5px",
};

const infoBoxNumber = {
  fontSize: "1.2rem",
  fontWeight: "bold",
  lineHeight: "1.2",
};
