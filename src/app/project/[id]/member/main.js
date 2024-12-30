'use client';

import React, { useState, useMemo } from "react";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import Project_AddMember from "../components/Project_ID_Create";

export default function Main({ data, members, leader, user }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selectedUser, setSelectedUser] = useState(null); // Trạng thái người dùng được chọn
  const [dialogOpen, setDialogOpen] = useState(false); // Trạng thái dialog

  const allUsers = useMemo(() => {
    const leadersWithRole = leader.map(item => ({ ...item, DisplayRole: "Quản lý" }));
    const membersWithRole = members.map(item => ({ ...item, DisplayRole: "Thành viên" }));
    return [...leadersWithRole, ...membersWithRole];
  }, [members, leader]);

  // Logic tìm kiếm và lọc
  const filteredUsers = useMemo(() => {
    return allUsers.filter(user => {
      const matchSearch = user.Name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchFilter = roleFilter ? user.DisplayRole === roleFilter : true;
      return matchSearch && matchFilter;
    });
  }, [allUsers, searchTerm, roleFilter]);

  const handleUserClick = (user) => {
    setSelectedUser(user); // Gán người dùng được chọn
    setDialogOpen(true); // Mở dialog
  };

  const handleDialogClose = () => {
    setDialogOpen(false); // Đóng dialog
    setSelectedUser(null); // Xóa trạng thái người dùng được chọn
  };

  return (
    <div style={{ fontFamily: 'sans-serif', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', marginBottom: '16px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Tìm kiếm thành viên..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            padding: '10.5px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            outline: 'none'
          }}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            minWidth: '150px',
            outline: 'none'
          }}
        >
          <option value="">Tất cả</option>
          <option value="Quản lý">Quản lý</option>
          <option value="Thành viên">Thành viên</option>
        </select>

        <Project_AddMember project={data._id} users={user} members={allUsers} />
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <li
              key={user._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '8px 0',
                borderBottom: '1px solid #ddd',
                cursor: 'pointer' // Thêm hiệu ứng trỏ chuột
              }}
              onClick={() => handleUserClick(user)} // Xử lý khi bấm vào người dùng
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#ccc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  color: '#fff'
                }}
              >
                {user.Name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 'bold' }}>{user.Name}</p>
                <p style={{ margin: 0, fontSize: '0.9em', color: '#555' }}>Vai trò: {user.DisplayRole}</p>
              </div>
            </li>
          ))
        ) : (
          <li>
            <p style={{ color: '#555', fontStyle: 'italic' }}>Không tìm thấy thành viên nào.</p>
          </li>
        )}
      </ul>

      {/* Dialog hiển thị thông tin chi tiết */}
      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <div className="Title_Popup" style={{ padding: 16, borderBottom: 'thin solid var(--background_1)' }}>
          Thông tin thành viên
        </div>
        <DialogContent>
          {selectedUser ? (
            <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <p><strong>Họ và tên:</strong> {selectedUser.Name}</p>
              <p><strong>Email:</strong> {selectedUser.Email}</p>
              <p><strong>Số điện thoại:</strong> {selectedUser.Phone}</p>
              <p><strong>Vai trò:</strong> {selectedUser.DisplayRole}</p>
              <p><strong>Địa chỉ:</strong> {selectedUser.Address || "Không có"}</p>
            </div>
          ) : (
            <p>Không có thông tin chi tiết.</p>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="primary">
            Đóng
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
