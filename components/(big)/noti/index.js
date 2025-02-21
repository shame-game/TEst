'use client'
import { IconSuccess } from "@/components/(icon)/icon"
import Dialog from "@mui/material/Dialog"

export default function Noti({ open, onClose, status, mes }) {
  return (
    <Dialog open={open} onClose={onClose}>
      <div style={{ padding: 16, width: 350 }}>
        <p className='text_2' style={{ marginTop: 16, marginBottom: -12, textAlign: 'center', color: status ? 'green' : 'red' }}>
          {status ? 'THÀNH CÔNG' : 'THẤT BẠI'}</p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {status ? <IconSuccess /> : null}
        </div>
        <p className='text_3_m' style={{ padding: '8px 16px 32px 16px', textAlign: 'center' }}>{mes}</p>
        <p className="text_4" onClick={onClose} style={{ padding: '10px 16px', borderRadius: 3, background: '#d4d4d4', color: '#4f4f4f', textAlign: 'center', cursor: 'pointer' }}>Tắt thông báo</p>
      </div>
    </Dialog>
  )
}