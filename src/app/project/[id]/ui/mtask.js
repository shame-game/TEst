'use client';

import React, { useMemo, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { renderIcon } from '@/app/function/client'
import { getFtoF } from '@/app/function';

export default function WorkDistributionChartDiv({ tasks, members, leader, type, subtask }) {
  const [open, setOpen] = useState(false);
  const [selectedUserTasks, setSelectedUserTasks] = useState([]);
  const [selectedUserName, setSelectedUserName] = useState('');

  const handleClickOpen = (userTasks, userName) => {
    setSelectedUserTasks(userTasks || []);
    setSelectedUserName(userName || 'Unknown');
    setOpen(true);
  };
  const handleClose = () => setOpen(false);

  const allUsers = useMemo(() => {
    const formatRole = (list, role) => list.map((item) => ({ ...item, DisplayRole: role }));
    return [...formatRole(leader, 'Quản lý'), ...formatRole(members, 'Thành viên')];
  }, [members, leader]);

  const calculateWorkStats = (tasks, allUsers) => {
    if (!tasks?.length) return { labels: [], completedData: [], pendingData: [], inProgressData: [], taskDetails: {} };

    const workStats = tasks.reduce(
      (stats, task) => {
        task.subTask?.forEach((subTask) => {
          if (subTask.doer) {
            const status = subTask.done ? 'completed' : subTask.doerDone ? 'pending' : 'inProgress';
            stats.taskDetails[subTask.doer] = stats.taskDetails[subTask.doer] || [];
            stats.taskDetails[subTask.doer].push({
              name: subTask.name,
              time: `${subTask.startDate || ''} - ${subTask.endDate || ''}`,
              type: getFtoF(subTask.taskCategory, type, '_id')[0].name,
              progress: status,
              foundation: [...new Set(subTask.foundation?.map(item => item.type) || [])],
              status: subTask.done ? 'Hoàn thành' : 'Chưa hoàn thành',
            });
            stats[subTask.doer] = stats[subTask.doer] || { completed: 0, pending: 0, inProgress: 0 };
            stats[subTask.doer][status]++;
          }
        });
        return stats;
      },
      { taskDetails: {} }
    );

    const labels = [];
    const completedData = [];
    const pendingData = [];
    const inProgressData = [];

    allUsers.forEach((user) => {
      const userId = user._id;
      const stats = workStats[userId] || { completed: 0, pending: 0, inProgress: 0 };
      const hasTasks = stats.completed || stats.pending || stats.inProgress;

      if (hasTasks) {
        labels.push(user.Name);
        completedData.push(stats.completed);
        pendingData.push(stats.pending);
        inProgressData.push(stats.inProgress);
      }
    });

    return { labels, completedData, pendingData, inProgressData, taskDetails: workStats.taskDetails };
  };

  const { labels, completedData, pendingData, inProgressData, taskDetails } = calculateWorkStats(tasks, allUsers);

  if (!labels.length) {
    return (
      <div style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8, textAlign: 'center', color: '#888' }}>
        Chưa có công việc nào được phân công
      </div>
    );
  }

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, background: '#fff', padding: 24 }}>
      <p className='text_2' style={{ paddingBottom: 32 }}>Chi Tiết Công Việc Thành Viên</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {labels.map((label, i) => {
          const completed = completedData[i];
          const pending = pendingData[i];
          const inProgress = inProgressData[i];
          const total = completed + pending + inProgress;
          const userId = allUsers.find((user) => user.Name === label)?._id;

          return (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 180, textAlign: 'start', borderRight: '1px solid #ddd', padding: '8px 0' }}>
                  {label}
                </div>
                <div
                  style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', gap: 4 }}
                  onClick={() => handleClickOpen(taskDetails[userId], label)}
                >
                  <p style={{ margin: 0 }} className='text_4_m'>Tổng: {total} công việc</p>
                  <div style={{ display: 'flex', height: 24, borderRadius: 4, overflow: 'hidden', cursor: 'pointer' }}>
                    {completed > 0 && (
                      <div style={{ width: `${(completed / total) * 100}%`, backgroundColor: '#4caf50' }} />
                    )}
                    {pending > 0 && (
                      <div style={{ width: `${(pending / total) * 100}%`, backgroundColor: '#FF9800' }} />
                    )}
                    {inProgress > 0 && (
                      <div style={{ width: `${(inProgress / total) * 100}%`, backgroundColor: '#9E9E9E' }} />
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
              selectedUserTasks.map((task, index) => {
                return (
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
                    <div className='text_4_m' style={{ flex: '1.6' }}>{task.name.length > 45 ? `${task.name.slice(0, 45)}...` : task.name}</div>
                    <div className='text_4_m' style={{ flex: '1' }}>{task.time}</div>
                    <div className='text_4_m' style={{ flex: '0.6' }}>{task.type}</div>
                    <div className='text_4_m' style={{ flex: '.5' }}>
                      {task.foundation.length > 0 ? (
                        task.foundation.map((type, index) => renderIcon(type, index))
                      ) : (<p style={{ fontSize: 14 }}>-</p>)}
                    </div>
                    <div className='text_4_m' style={{ flex: '.5' }}>{task.status}</div>
                  </div>
                )
              })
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
