'use client';

import React from 'react';
import { useState, useMemo } from 'react';
import Pagination from '@mui/material/Pagination';
import { Avatar } from '@mui/material';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Personnel_create from './create';
import Personnal_Update_User from './update';
import { Role_user } from '@/data/datal';
import ReportPopup from '@/components/(big)/task/report/repo';

const svg_eye = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width={18} height={18} fill="var(--text)">
    <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM216 336l24 0 0-64-24 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l48 0c13.3 0 24 10.7 24 24l0 88 8 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-80 0c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z" />
  </svg>
);

const StudentRow = React.memo(function StudentRow({ data }) {
  const data_role = Role_user()
  const user_role = data_role.filter((t) => t.value == data.Role)[0].label

  return (
    <div className="student-row">
      <div style={{ flex: 0.3 }}>
        <Avatar src={data.Avt} />
      </div>
      <p style={{ flex: 1 }} className="text_3_m">
        {data.Name}
      </p>
      <p style={{ flex: 0.8 }} className="text_3_m">
        {data.Phone || 'Trống'}
      </p>
      <p style={{ flex: 1.3 }} className="text_3_m">
        {data.Email || 'Trống'}
      </p>
      <p style={{ flex: 1.3 }} className="text_3_m">
        {data.Point || 0} Điểm
      </p>
      <p style={{ flex: 0.8 }} className="text_3_m">
        {user_role}
      </p>
      <Box
        sx={{
          flex: 0.5,
          display: 'flex',
          alignItems: 'center',
          color: 'var(--text)',
          fontWeight: '500',
          gap: 1,
        }}
      >
        <Tooltip title="Chi tiết">
          <div className="icon_listUser flex_center">{svg_eye}</div>
        </Tooltip>
        <Tooltip title="Chỉnh sửa quyền">
          <div className="icon_listUser flex_center">
            <Personnal_Update_User data={data} />
          </div>
        </Tooltip>
        <Tooltip title="Báo cáo tháng">
          <div className="icon_listUser" style={{ marginLeft: 1 }}>
            <ReportPopup status={data.sendEmail} user={data} />
          </div>
        </Tooltip>
      </Box>

      <style jsx>{`
        .icon_listUser {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .icon_listUser:hover {
          cursor: pointer;
          background-color: var(--background_1);
        }
        .student-row {
          display: flex;
          padding: 12px 16px;
          background-color: white;
          border-bottom: 1px solid #ccc;
          align-items: center;
        }
        .student-item {
          flex: 1;
          text-align: center;
          font-size: 14px;
          color: var(--text);
        }
        .actions {
          display: flex;
          gap: 8px;
        }
        .view-btn {
          background-color: #2196f3;
          color: white;
        }
        .edit-btn {
          background-color: #ffc107;
          color: white;
        }
        .delete-btn {
          background-color: #f44336;
          color: white;
        }
      `}</style>
    </div>
  );
});

export default function UserList({ data }) {
  const [page, setPage] = useState(1);
  const [searchValue, setSearchValue] = useState('');
  const studentsPerPage = 8;
  const filteredData = useMemo(() => {
    return data.filter((student) =>
      student.Name?.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [data, searchValue]);
  const indexOfLastStudent = page * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = useMemo(() => {
    return filteredData.slice(indexOfFirstStudent, indexOfLastStudent);
  }, [filteredData, indexOfFirstStudent, indexOfLastStudent]);
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    setPage(1);
  };

  return (
    <div className="user-list">
      <div className="actions">
        <input
          className="search-input"
          placeholder="Tìm kiếm theo tên nhân viên"
          value={searchValue}
          onChange={handleSearchChange}
        />
      </div>

      <div className="table-header">
        <p style={{ flex: 0.3 }}></p>
        <p className="text_3" style={{ flex: 1, color: 'white', padding: '6px' }}>
          Họ và Tên
        </p>
        <p className="text_3" style={{ flex: 0.8, color: 'white', padding: '6px' }}>
          Liên Hệ
        </p>
        <p className="text_3" style={{ flex: 1.3, color: 'white', padding: '6px' }}>
          Email
        </p>
        <p className="text_3" style={{ flex: 1.3, color: 'white', padding: '6px' }}>
          Điểm đánh giá công việc
        </p>
        <p className="text_3" style={{ flex: 0.8, color: 'white', padding: '6px' }}>
          Quyền
        </p>
        <p className="text_3" style={{ flex: 0.5, color: 'white', padding: '6px' }}>
          Hành Động
        </p>
      </div>

      {currentStudents.map((student, index) => (
        <StudentRow key={index} data={student} />
      ))}

      <div className="pagination">
        <Pagination
          count={Math.ceil(filteredData.length / studentsPerPage)}
          page={page}
          onChange={handleChangePage}
          color="primary"
        />
      </div>

      <style jsx>{`
        .user-list {
          padding: 16px;
          background-color: white;
          box-shadow: var(--box);
          border-radius: 8px;
        }

        .actions {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
        }

        .search-input {
          margin-left: auto;
          padding: 6px 12px;
          font-size: 14px;
          border: 1px solid #ccc;
          border-radius: 4px;
          width: 300px;
        }

        .table-header {
          display: flex;
          background-color: var(--main);
          color: white;
          padding: 8px 16px;
          border-radius: 4px;
        }

        .header-item {
          flex: 1;
          text-align: center;
          font-weight: bold;
        }

        .pagination {
          margin-top: 16px;
          display: flex;
          justify-content: center;
        }
      `}</style>
    </div>
  );
}


