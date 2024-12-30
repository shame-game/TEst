'use client';

import React, { useMemo } from 'react';

export default function WorkDistributionChartDiv({ tasks, members, leader }) {
  const allUsers = useMemo(() => {
    const formatRole = (list, role) => list.map((item) => ({ ...item, DisplayRole: role }));
    return [...formatRole(leader, 'Quản lý'), ...formatRole(members, 'Thành viên')];
  }, [members, leader]);

  const calculateWorkStats = (tasks, allUsers) => {
    if (!tasks?.length) return { labels: [], completedData: [], pendingData: [], inProgressData: [] };

    const workStats = tasks.reduce((stats, task) => {
      task.subTask?.forEach((subTask) => {
        if (subTask.doer) {
          const status = subTask.done
            ? 'completed'
            : subTask.doerDone
              ? 'pending'
              : 'inProgress';
          stats[subTask.doer] = stats[subTask.doer] || { completed: 0, pending: 0, inProgress: 0 };
          stats[subTask.doer][status]++;
        }
      });
      return stats;
    }, {});

    const labels = [];
    const completedData = [];
    const pendingData = [];
    const inProgressData = [];

    Object.entries(workStats).forEach(([userId, { completed, pending, inProgress }]) => {
      const user = allUsers.find((u) => u._id === userId);
      labels.push(user?.Name || 'Unknown');
      completedData.push(completed || 0);
      pendingData.push(pending || 0);
      inProgressData.push(inProgress || 0);
    });

    return { labels, completedData, pendingData, inProgressData };
  };

  const { labels, completedData, pendingData, inProgressData } = calculateWorkStats(tasks, allUsers);

  if (!labels.length) {
    return (
      <div style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8, textAlign: 'center', color: '#888' }}>
        Chưa có công việc nào được phân công
      </div>
    );
  }

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, background: '#fff', padding: 16 }}>
      <p style={{ marginBottom: 16 }}>Chi Tiết Công Việc Thành Viên</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {labels.map((label, i) => {
          const completed = completedData[i];
          const pending = pendingData[i];
          const inProgress = inProgressData[i];
          const total = completed + pending + inProgress;

          return (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 180, textAlign: 'start', borderRight: '1px solid #ddd', padding: '8px 0' }}>
                  {label}
                </div>
                <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <p style={{ margin: 0 }}>Tổng: {total} công việc</p>
                  <div style={{ display: 'flex', height: 24, borderRadius: 4, overflow: 'hidden' }}>
                    {completed > 0 && (<div style={{ width: `${(completed / total) * 100}%`, backgroundColor: '#4caf50' }} />)}
                    {pending > 0 && (<div style={{ width: `${(pending / total) * 100}%`, backgroundColor: '#FF9800' }} />)}
                    {inProgress > 0 && (<div style={{ width: `${(inProgress / total) * 100}%`, backgroundColor: '#9E9E9E' }} />)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
