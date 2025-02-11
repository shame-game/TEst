"use client";
import React from "react";

export default function ProgressCard({ subtask }) {
  const totalTasks = subtask.length;
  const completedTasks = subtask.filter((task) => task.checkdone.length == 0 ? false : task.checkdone[task.checkdone.length - 1].status).length; // Hoàn thành
  const pendingApprovalTasks = subtask.filter(
    (task) => !(task.checkdone.length == 0 ? false : task.checkdone[task.checkdone.length - 1].status) && task.done
  ).length;
  const inProgressTasks = subtask.filter(
    (task) => !(task.checkdone.length == 0 ? false : task.checkdone[task.checkdone.length - 1].status) && !task.done
  ).length;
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
        marginBottom: 16,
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
export const infoBoxStyle = (bgColor) => ({
  backgroundColor: bgColor,
  color: "#fff",
  padding: "10px 15px",
  borderRadius: "8px",
  flex: "1 1 100px",
  textAlign: "center",
  minWidth: "120px",
});

export const infoBoxTitle = {
  fontSize: "0.9rem",
  fontWeight: "bold",
  marginBottom: "5px",
};

export const infoBoxNumber = {
  fontSize: "1.2rem",
  fontWeight: "bold",
  lineHeight: "1.2",
};
