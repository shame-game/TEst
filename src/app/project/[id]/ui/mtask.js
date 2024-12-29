'use client';

import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import Box from '@mui/material/Box';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

export default function WorkDistributionChart({ tasks, members, leader }) {

  // Kết hợp thành viên và quản lý thành một danh sách
  const allUsers = useMemo(() => {
    const leadersWithRole = leader.map((item) => ({ ...item, DisplayRole: 'Quản lý' }));
    const membersWithRole = members.map((item) => ({ ...item, DisplayRole: 'Thành viên' }));
    return [...leadersWithRole, ...membersWithRole];
  }, [members, leader]);

  const calculateWorkStats = (tasks, allUsers) => {
    if (!tasks || tasks.length === 0) {
      return { labels: [], data: [] };
    }

    // Khởi tạo đếm công việc theo trạng thái
    const workStats = {};

    tasks.forEach((task) => {
      const addWork = (doer, status) => {
        if (!workStats[doer]) {
          workStats[doer] = { completed: 0, pending: 0, inProgress: 0 };
        }
        workStats[doer][status]++;
      };

      if (task.doer) {
        if (task.checkerDone) addWork(task.doer, 'completed');
        else if (task.doerDone) addWork(task.doer, 'pending');
        else addWork(task.doer, 'inProgress');
      }

      if (task.subTask && task.subTask.length > 0) {
        task.subTask.forEach((subTask) => {
          if (subTask.doer) {
            if (subTask.done) addWork(subTask.doer, 'completed');
            else if (subTask.doerDone) addWork(subTask.doer, 'pending');
            else addWork(subTask.doer, 'inProgress');
          }
        });
      }
    });

    // Map từ `_id` sang tên người dùng
    const labels = [];
    const completedData = [];
    const pendingData = [];
    const inProgressData = [];

    for (const userId in workStats) {
      const user = allUsers.find((u) => u._id === userId);
      labels.push(user ? user.Name : 'Unknown');
      completedData.push(workStats[userId].completed || 0);
      pendingData.push(workStats[userId].pending || 0);
      inProgressData.push(workStats[userId].inProgress || 0);
    }

    return { labels, completedData, pendingData, inProgressData };
  };

  const { labels, completedData, pendingData, inProgressData } = calculateWorkStats(tasks, allUsers);

  // Dữ liệu biểu đồ
  const options = {
    indexAxis: 'y', // Biểu đồ ngang
    responsive: true,
    maintainAspectRatio: false, // Cho phép biểu đồ co dãn linh hoạt
    plugins: {
      legend: {
        display: false, // Bỏ chú thích
      },
      tooltip: {
        callbacks: {
          label: (tooltipItem) => `${tooltipItem.raw} công việc`,
        },
      },
    },
    scales: {
      x: {
        stacked: true, // Hiển thị chồng lấp các giá trị
        grid: {
          display: false, // Bỏ đường kẻ dọc
        },
        ticks: {
          stepSize: 1,
        },
      },
      y: {
        stacked: true, // Hiển thị chồng lấp các giá trị
        grid: {
          display: false, // Bỏ đường kẻ ngang
        },
      },
    },
  };

  const chartData = {
    labels: labels,
    datasets: [
      {
        label: 'Hoàn thành',
        data: completedData,
        backgroundColor: '#4caf50',
        borderColor: '#388e3c',
        barThickness: 20, // Độ dày cố định cho các thanh
        maxBarThickness: 30, // Giới hạn độ dày tối đa
        borderRadius: 5
      },
      {
        label: 'Chờ duyệt',
        data: pendingData,
        backgroundColor: '#FF9800',
        borderColor: '#F57C00',
        barThickness: 20,
        maxBarThickness: 30,
        borderRadius: 5
      },
      {
        label: 'Đang thực hiện',
        data: inProgressData,
        backgroundColor: '#9E9E9E',
        borderColor: '#616161',
        barThickness: 20,
        maxBarThickness: 30,
        borderRadius: 5
      },
    ],
  };

  return (
    <Box
      sx={{
        p: 2,
        border: '1px solid #ddd',
        borderRadius: 2,
        backgroundColor: '#fff',
        height: Math.max(40 * labels.length, 200), // Giảm chiều cao để phù hợp hơn
      }}
    >
      {labels.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center', color: '#888' }}>
          Chưa có công việc nào được phân công
        </Typography>
      ) : (
        <Bar data={chartData} options={options} />
      )}
    </Box>
  );
}
