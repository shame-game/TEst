'use client';

import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { getFtoF } from '@/function';

export default function WorkDistributionChartDiv({ subtask, user }) {
  const [open, setOpen] = useState(false);
  const [selectedUserTasks, setSelectedUserTasks] = useState([]);
  const [selectedUserName, setSelectedUserName] = useState('');

  const handleClickOpen = (userTasks, userName) => {
    setSelectedUserTasks(userTasks || []);
    setSelectedUserName(userName || 'Unknown');
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const calculateWorkStats = (subtask) => {
    if (!subtask || subtask.length === 0) {
      return { labels: [], completedData: [], pendingData: [], inProgressData: [], taskDetails: {}, totals: [] };
    }

    const workStats = subtask.reduce(
      (stats, task) => {
        const doer = getFtoF(task.doer, user, '_id')[0]
        const checkdone = task.checkdone.length == 0 ? false : task.checkdone[task.checkdone.length - 1].status
        if (doer) {
          const userId = doer._id;
          const userName = doer.Name;
          const isCompleted = checkdone === true;
          const isPending = checkdone === false && task.done === true;
          const isInProgress = checkdone === false && task.done === false;

          if (!stats.taskDetails[userId]) {
            stats.taskDetails[userId] = {
              name: userName,
              tasks: [],
            };
          }

          stats.taskDetails[userId].tasks.push({
            name: task.name,
            time: `${task.startDate} - ${task.endDate}`,
            type: task.taskCategory.name,
            foundation: task.foundation?.map((f) => f.type) || [],
            status: isCompleted
              ? 'Hoàn thành'
              : isPending
                ? 'Chờ duyệt'
                : 'Đang thực hiện',
          });

          if (!stats[userId]) {
            stats[userId] = { completed: 0, pending: 0, inProgress: 0, total: 0 };
          }

          // Increment trạng thái công việc
          if (isCompleted) stats[userId].completed++;
          if (isPending) stats[userId].pending++;
          if (isInProgress) stats[userId].inProgress++;
          stats[userId].total++;
        }
        return stats;
      },
      { taskDetails: {} }
    );

    const labels = [];
    const completedData = [];
    const pendingData = [];
    const inProgressData = [];
    const totals = [];

    Object.keys(workStats.taskDetails).forEach((userId) => {
      const userStats = workStats[userId] || { completed: 0, pending: 0, inProgress: 0, total: 0 };
      const userName = workStats.taskDetails[userId].name;

      labels.push(userName);
      completedData.push(userStats.completed || 0);
      pendingData.push(userStats.pending || 0);
      inProgressData.push(userStats.inProgress || 0);
      totals.push(userStats.total || 0);
    });

    return { labels, completedData, pendingData, inProgressData, totals, taskDetails: workStats.taskDetails };
  };

  const { labels, completedData, pendingData, inProgressData, totals, taskDetails } = calculateWorkStats(subtask);

  if (!labels.length) {
    return (
      <div style={{ padding: 16, background: 'white', borderRadius: 8, textAlign: 'center', color: '#888', marginBottom: 16 }}>
        Chưa có công việc nào được phân công
      </div>
    );
  }

  const maxTasks = Math.max(...totals);

  return (
    <div style={{ border: '1px solid var(--background_1)', borderRadius: 8, background: '#fff', padding: 24, marginBottom: 16 }}>
      <p className='text_2' style={{ paddingBottom: 32 }}>Chi Tiết Công Việc Thành Viên</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {labels.map((label, index) => {
          const completed = completedData[index];
          const pending = pendingData[index];
          const inProgress = inProgressData[index];
          const total = totals[index];
          const userId = Object.keys(taskDetails).find(
            (id) => taskDetails[id].name === label
          );

          return (
            <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 180, textAlign: 'start', borderRight: '1px solid #ddd', padding: '8px 0' }}>
                  {label}
                </div>
                <div
                  style={{
                    flex: 1,
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    height: '50px',
                  }}
                  onClick={() => handleClickOpen(taskDetails[userId].tasks, label)}
                >
                  <p className='text_4' style={{ margin: 0, fontWeight: 'bold' }}>
                    Tổng: {total} công việc
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      height: '24px',
                      width: `${(total / maxTasks) * 100}%`,
                      background: '#f1f1f1',
                      borderRadius: 4,
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                  >
                    {completed > 0 && (
                      <div
                        style={{
                          width: `${(completed / total) * 100}%`,
                          backgroundColor: '#4caf50', // Xanh lá cây
                          height: '24px',
                        }}
                      />
                    )}
                    {pending > 0 && (
                      <div
                        style={{
                          width: `${(pending / total) * 100}%`,
                          backgroundColor: '#FFD700', // Màu vàng
                          height: '24px',
                        }}
                      />
                    )}
                    {inProgress > 0 && (
                      <div
                        style={{
                          width: `${(inProgress / total) * 100}%`,
                          backgroundColor: '#9E9E9E', // Màu xám
                          height: '24px',
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Dialog fullWidth={true} maxWidth="lg" open={open} onClose={handleClose}>
        <Box className="Title_Popup" sx={{ p: 2, borderBottom: 'thin solid var(--background_1)' }}>
          Chi tiết công việc của {selectedUserName}
        </Box>
        <div style={{ height: '70vh', padding: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.5rem 1rem',
              backgroundColor: 'var(--main)',
              height: '32px',
              alignItems: 'center',
              borderRadius: '5px',
            }}
          >
            <div style={{ color: 'white', fontSize: '12px', fontWeight: '500', flex: '1.6' }}>TÊN CÔNG VIỆC</div>
            <div style={{ color: 'white', fontSize: '12px', fontWeight: '500', flex: '1' }}>THỜI GIAN</div>
            <div style={{ color: 'white', fontSize: '12px', fontWeight: '500', flex: '0.6' }}>LOẠI</div>
            <div style={{ color: 'white', fontSize: '12px', fontWeight: '500', flex: '0.5' }}> NỀN TẢNG </div>
            <div style={{ color: 'white', fontSize: '12px', fontWeight: '500', flex: '0.5' }}> TRẠNG THÁI </div>
          </div>
          <div style={{ flex: 1 }}>
            {selectedUserTasks.length > 0 ? (
              selectedUserTasks.map((task, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.5rem 1rem',
                    backgroundColor: index % 2 === 0 ? '#f5f5f5' : '#fff',
                    height: '32px',
                    alignItems: 'center',
                  }}
                >
                  <div className='text_4_m' style={{ flex: '1.6' }}>{task.name}</div>
                  <div className='text_4_m' style={{ flex: '1' }}>{task.time}</div>
                  <div className='text_4_m' style={{ flex: '0.6' }}>{task.type}</div>
                  <div className='text_4_m' style={{ flex: '.5' }}>
                    {task.foundation.map((type, index) => (
                      <span key={index}>{type}</span>
                    ))}
                  </div>
                  <div className='text_4_m' style={{ flex: '.5' }}>{task.status}</div>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', color: '#888' }}>Không có công việc nào.</p>
            )}
          </div>
        </div>
        <DialogActions>
          <Button onClick={handleClose}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
