"use client";
import { formatDateToDDMMYYYY } from "@/app/function";
import React, { useState } from "react";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import LibraryAddCheckRoundedIcon from "@mui/icons-material/LibraryAddCheckRounded";
import CircularProgress from "@mui/material/CircularProgress";
import Backdrop from "@mui/material/Backdrop";
import fetchApi from "@/utils/API_suport/fetchData";

export default function Check({ tasks, subtasks, token }) {

  const [isLoading, setIsLoading] = useState(false);
  const mainTasks = tasks.filter((task) => !task.checkerDone);

  const task_checkdoneclone_ = async (subId, id, done) => {
    setIsLoading(true);
    if (done) {
      alert("Công việc này đã hoàn thành");
      setIsLoading(false);
    } else {
      try {
        await fetchApi("/task_cloneCheck", {
          method: "POST",
          body: JSON.stringify({ subId, id }),
        });
        window.location.reload();
      } catch (error) {
        console.error(error);
        setIsLoading(false);
      }
    }
  };

  const checkerDone = async (id) => {
    setIsLoading(true);
    try {
      const response = await fetch(`https://todo.tr1nh.net/api/task/${id}/checker-done`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      setIsLoading(false);
      if (response.ok) {
        // window.location.reload();
      } else {
        const errorData = await response.json();
        alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
      }
    } catch (error) {
      setIsLoading(false);
      alert(`Đã xảy ra lỗi: ${error.message}`);
    }
  };


  return (
    <section
      style={{
        backgroundColor: "#fff",
        borderRadius: "8px",
        padding: 24,
        border: "thin solid var(--background_1)",
      }}
    >
      <h2 className="text_2" style={{ marginBottom: 16 }}>
        Danh sách công việc chờ duyệt thực hiện ({mainTasks.length} công việc)
      </h2>
      <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px" }}>
        {mainTasks.length > 0 ? <>
          {mainTasks.map((task) => (
            <div
              key={task._id}
              style={{
                marginBottom: "15px",
                padding: 6,
                display: "flex",
                gap: 16,
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "5px",
                  }}
                >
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
                <div
                  style={{
                    fontSize: "14px",
                    color: "#777",
                    marginBottom: 3,
                  }}
                >
                  Ngày bắt đầu: {formatDateToDDMMYYYY(task.startDate)}
                </div>
                <div className="text_4">
                  Người thực hiện:
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Tooltip
                  title="Duyệt"
                  onClick={() =>
                    checkerDone(task._id)
                  }
                >
                  <IconButton size="small" sx={{ p: 0.8 }}>
                    <LibraryAddCheckRoundedIcon
                      fontSize="small"
                    />
                  </IconButton>
                </Tooltip>
                <div
                  style={{
                    height: "100%",
                    width: "2px",
                    background: "#e2be00",
                  }}
                ></div>
              </div>
            </div>
          ))}
        </> : <p className="text_3" style={{ marginBottom: 16, color: '#28a745' }}>Không có công việc chính nào cần duyệt thực hiện</p>}
      </div>
      <h2 className="text_2" style={{ marginBottom: 16 }}>
        Danh sách công việc chờ duyệt hoàn thành ({subtasks.filter((task) => !task.checkdone).length} công việc)
      </h2>
      <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "10px" }}>
        {subtasks.filter((task) => !task.checkdone).length > 0 ? <>
          {subtasks.filter((task) => !task.checkdone).map((subTask) => {
            return (
              <div key={subTask._id}
                style={{
                  marginBottom: "15px",
                  padding: 6,
                  display: "flex",
                  gap: 16,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "5px",
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: "#28a745",
                        color: "#fff",
                        borderRadius: "8px",
                        padding: "2px 8px",
                        fontSize: "12px",
                        marginRight: "8px",
                      }}
                    >
                      {subTask.taskCategory.name}
                    </span>
                    <strong>{subTask.name} </strong>
                  </div>
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#777",
                      marginBottom: 3,
                    }}
                  >
                    Ngày bắt đầu: {formatDateToDDMMYYYY(subTask.startDate)}
                  </div>
                  <div className="text_4">
                    Người thực hiện: {subTask.doer.name}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Tooltip
                    title="Duyệt"
                    onClick={() =>
                      task_checkdoneclone_(subTask._id, subTask.id, subTask.checkdone)
                    }
                  >
                    <IconButton size="small" sx={{ p: 0.8 }}>
                      <LibraryAddCheckRoundedIcon
                        fontSize="small"
                      />
                    </IconButton>
                  </Tooltip>
                  <div
                    style={{
                      height: "100%",
                      width: "2px",
                      background: "#e2be00",
                    }}
                  ></div>
                </div>
              </div>
            )
          })}</> : <p className="text_3" style={{ marginBottom: 16, color: '#28a745' }}>Không có công việc nào cần duyệt hoàn thành</p>}
      </div>
      <Backdrop sx={{ color: "#fff", zIndex: 9999 }} open={isLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </section>
  );
}
