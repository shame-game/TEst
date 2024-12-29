'use client'

import React, { useState, useMemo } from "react"; // React hooks
import Project_AddMember from "../components/Project_ID_Create";

export default function Main({ data, members, leader, user }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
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

  const handleAddMember = () => {
    alert("Thêm thành viên mới");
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
                borderBottom: '1px solid #ddd'
              }}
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
    </div>
  );
}