import { Group_Read_All, Project_Read_One, User_Read_All } from "@/data/getdata"
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import Update from "./ui/update";
import SettingNoti from "./ui/main";
export default async function Page({ params }) {
  const { id } = await params
  const data = await Project_Read_One(id)
  if (!data.noti) data.noti = { id: '546395528005701301', name: '[noti] DM.S4H.Edu.vn' }
  const group = await Group_Read_All()
  return (
    <div style={{ width: '100%', background: 'white', padding: 16, height: '100%', overflow: 'hidden', overflowY: 'auto' }} className="Wrap_Scroll">
      {/* Phần hiển thị nhóm */}
      <div style={{ border: 'thin solid var(--border)', padding: 8, borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ padding: 6, background: '#d9ffd0', border: 'thin solid #adff6a', borderRadius: 4, gap: 8 }} className="flex_center">
          <NotificationsActiveRoundedIcon sx={{ color: '#3a8100' }} />
          <p className="text_4">{data.noti.name}</p>
        </div>
        <Update id={data._id} noti={data.noti.id} d={group} />
      </div>
      {/* Cài đặt thông báo */}
      <SettingNoti data={data} />
    </div>
  )
}
