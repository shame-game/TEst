'use client'

import { useState } from "react";
import { Card } from "@mui/material";
import Grid from '@mui/material/Unstable_Grid2';
import Box from "@mui/material/Box";
import Link from "next/link";
import Image from "next/image";
import CardContent from "@mui/material/CardContent";
import Taskmore_Create from './create'
import formatDateToDDMMYYYY from '@/function/index'
export default function Main({ data, type, user }) {
  console.log(data);

  const [filteredData, setFilteredData] = useState(data);
  const [activeFilter, setActiveFilter] = useState("all");
  // Hàm để xử lý lọc
  const handleFilter = (type) => {
    setActiveFilter(type); // Cập nhật nút đang được chọn
    if (type === "all") {
      setFilteredData(data); // Hiển thị tất cả
    } else {
      setFilteredData(data.filter(item => item.type == type)); // Lọc theo type
    }
  };
  return (
    <Card sx={{ height: '100%', boxShadow: ' rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;' }}>
      <Grid container spacing={2} sx={{ m: 0, height: '100%' }}>
        <Grid xs={2} sx={{ position: 'relative', borderRight: 'thin solid var(--border)' }}>
          <div style={{ height: 54.4, margin: 8, marginBottom: 0 }} className="flex_center">
            <p className="text_1">Việc làm thêm</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: 8 }}>
            <div
              style={{
                width: '100% ',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                background: activeFilter === "all" ? 'var(--main)' : 'transparent',
                border: 'none',
                borderRadius: '3px',
                color: activeFilter === "all" ? 'white' : 'var(--text)',
                gap: 16,
                cursor: 'pointer'
              }}
              onClick={() => handleFilter("all")}
            >Tất cả </div>
            {type.map((t, index) => (
              <div
                key={index}
                style={{
                  width: '100% ',
                  padding: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  background: activeFilter === t.name ? 'var(--main)' : 'transparent',
                  border: 'none',
                  borderRadius: '3px',
                  color: activeFilter === t.name ? 'white' : 'var(--text)',
                  gap: 16,
                  cursor: 'pointer'
                }}
                onClick={() => handleFilter(t.name)}
              >{t.name}</div>
            ))}
            <div
              style={{
                width: '100% ',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                background: activeFilter === "ove" ? 'var(--main)' : 'transparent',
                border: 'none',
                borderRadius: '3px',
                color: activeFilter === "ove" ? 'white' : 'var(--text)',
                gap: 16,
                cursor: 'pointer'
              }}
              onClick={() => handleFilter("ove")}
            >Khác </div>
          </div>
        </Grid>
        <Grid xs={10} sx={{
          position: 'relative',
          height: '100%',
          display: 'flex',
          flexDirection: 'column'
        }}>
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
                outline: 'none',
                transition: 'border-color 0.3s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#007bff';
                e.target.style.boxShadow = '0 0 5px rgba(0, 123, 255, 0.5)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#ccc';
                e.target.style.boxShadow = 'none';
              }}
            />
            <Taskmore_Create type={type} user={user} />
          </Card>
          <div style={{ flex: 1, overflow: 'hidden', overflowY: 'auto' }} className="Wrap_Scroll_n" >
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, pt: 1, m: 1, }}>
              {filteredData.map((tool, index) => {
                return (
                  <Card key={index} sx={{
                    maxWidth: 280, cursor: 'pointer', ':hover': {
                      boxShadow: `rgba(60, 64, 67, 0.3) 0px 1px 2px 0px, rgba(60, 64, 67, 0.15) 0px 1px 3px 1px;`
                    }
                  }}>
                    <Box sx={{ position: 'relative', zIndex: 1 }}></Box>
                    {tool.link ? <Link href={tool.link} target="_blank" rel="noopener noreferrer">
                      <div
                        style={{
                          width: '100%',
                          height: 'auto',
                          aspectRatio: '16/9',
                          position: 'relative',
                          zIndex: 0
                        }}
                      >
                        <Image
                          fill
                          style={{ objectFit: 'cover' }}
                          src={tool.banner}
                          alt={tool.name}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      </div>
                    </Link> : null}
                    <CardContent>
                      <p className="text_3" >
                        {tool.name.length > 25
                          ? `${tool.name.substring(0, 25)}...`
                          : tool.name}
                      </p>
                      <p className="text_4_m" style={{ marginBottom: 8 }}>
                        {tool.description.length > 60
                          ? `${tool.description.substring(0, 60)}...`
                          : tool.description}
                      </p>
                      <p className="text_4_m" >  Hạn thực hiện: {formatDateToDDMMYYYY(tool.deadline)} </p>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          </div>
        </Grid>
      </Grid>
    </Card >

  );
}


const tiktok = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width={21} height={21} style={{ color: '#4a4951', marginLeft: 2 }}>
    <path d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z" />
  </svg>
)