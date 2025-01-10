import { Group_Read_All } from "@/data/getdata";
import Card from "@mui/material/Card";
import Group_Create from "../ui/create";
import Tooltip from '@mui/material/Tooltip';
import IconButton from "@mui/material/IconButton";
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import Link from "next/link";
import Delete from "../ui/delete";
import Update from "../ui/update";
export default async function Page({ }) {
  const data = await Group_Read_All()

  return (
    <div>
      <Card
        sx={{
          backgroundImage: 'url(https://static.canva.com/web/images/e733916c4616f5baa19098cc2844369b.jpg)',
          display: 'flex',
          borderRadius: '3px',
          p: 1,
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
        />
        <Group_Create />
      </Card>
      <div style={{ display: 'flex', marginTop: 16, gap: 5 }}>
        {data.length ? <>
          {data.map((t, index) => (
            <div
              key={index}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 3,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: 'white',
                width: 'calc(20% - 5px)'
              }}
            >
              <div style={{ display: 'flex', gap: 8, padding: 16, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 3 }}>
                  <h3 className="text_3" style={{ fontSize: 16, color: '#333', textAlign: 'start' }}>
                    {t.name}
                  </h3>
                  <p className="text_4_m" style={{ color: '#777' }}>
                    id: {t.id}
                  </p>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 6,
                  background: '#fff',
                  padding: '5px 16px',
                  borderTop: '1px solid #ddd',
                }}
              >
                {t.link ? <Tooltip title="Tham gia">
                  <Link href={t.link}>
                    <IconButton size="small" >
                      <GroupAddIcon sx={{ fontSize: 24 }} />
                    </IconButton>
                  </Link>
                </Tooltip> : null}

                <Update _id={t._id} name={t.name} id={t.id} link={t.link} />
                <Delete id={t._id} />
              </div>
            </div>
          ))}
        </> : <p style={{ padding: '16px 0' }}>Không có nhóm Zalo</p>}
      </div>
    </div>
  )
}

