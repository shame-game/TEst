'use client';
import { useState } from 'react';

import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { getFtoF } from '@/function';
import Taskmore_Create from './create';
import Check from './check';
import CardTask from './cardTask';

export default function Main({ data, type, user, datauser }) {
  let role = user.user.Role == 'Quản lý'
  const [filteredData, setFilteredData] = useState(data.filter(t => !t.doer && t.createdBy != user.id && new Date() <= new Date(t.deadline) &&
    !t.checkdone.some(t => t.doer == user.id && t.status == 1)));

  const [check_dialog, setcheck_dialog] = useState(false);
  const task_tr = data.filter(item => item.status);
  return (
    <>
      <Card
        sx={{
          backgroundImage: 'url(https://static.canva.com/web/images/e733916c4616f5baa19098cc2844369b.jpg)',
          display: 'flex',
          borderRadius: '3px',
          p: 1,
          m: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          overflow: 'unset'
        }}
      >
        <input
          type="text"
          placeholder="Nhập thông tin..."
          style={{
            backgroundColor: '#ffffff',
            border: 'none',
            borderRadius: '3px',
            padding: '10px',
            fontSize: '16px',
            width: '450px',
            boxSizing: 'border-box',
            outline: 'none'
          }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          {role &&
            <div
              className="flex_center"
              style={{
                height: 39,
                background: 'white',
                borderRadius: 3,
                cursor: 'pointer',
                color: 'var(--main)',
                padding: '0 16px',
                gap: 8
              }}
              onClick={() => setcheck_dialog(true)}
            >
              <NotificationsIcon sx={{ color: 'var(--main)', fontSize: 18 }} />
              Duyệt ({data.filter(t => !t.status).length})
            </div>
          }
          <Taskmore_Create type={type} user={user} />
        </div>
      </Card>

      {/* Dialog hiển thị các công việc chờ duyệt */}
      <Check open={check_dialog} onClose={() => setcheck_dialog(false)} data={data} type={type} />

      {/* Danh sách công việc chính */}
      <div style={{ flex: 1, overflow: 'hidden', overflowY: 'auto' }} className="Wrap_Scroll_n">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, pt: 1, m: 1 }}>
          {filteredData.filter(t => t.status === true).map((tool, index) => {
            const typex = getFtoF(tool.type, type, '_id');
            return (
              <CardTask data={tool} type={typex} me={user} key={index} datauser={datauser} />
            );
          })}
        </Box>
      </div>

      {/* Dialog chi tiết công việc */}

    </>
  );
}
