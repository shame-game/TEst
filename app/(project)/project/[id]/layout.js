import { getFtoF } from "@/function";
import Chip from "@mui/material/Chip";
import Project_ID_Update from "./ui/update";
import Nav from './ui/nav';
import { Project_Read_One, Dep_Read_All, Project_Read_Status, Task_Read_All, Task_Read_Type, Task_Read_One } from '@/data/getdata';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';
import AlarmOnRoundedIcon from '@mui/icons-material/AlarmOnRounded';
import ManageAccountsRoundedIcon from '@mui/icons-material/ManageAccountsRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import Report from "./ui/report";

export default async function Page({ children, params }) {
  const { id } = await params;
  const data = await Project_Read_One(id);
  if (!data.noti) data.noti = { id: '546395528005701301', name: '[noti] DM.S4H.Edu.vn' }
  const department = await Dep_Read_All();
  const status = await Project_Read_Status()
  let f = getFtoF(data.department, department, '_id')
  let datatask = await Task_Read_All()
  let datatypetask = await Task_Read_Type()
  for (let index = 0; index < datatask.length; index++) {
    datatask[index] = await Task_Read_One(datatask[index]._id);
  }
  datatask = datatask.filter(t => t.project && t.project._id == id)
  
  const details = [
    { icon: <EventNoteRoundedIcon />, label: "Thời gian bắt đầu", value: data.createdAt },
    { icon: <AlarmOnRoundedIcon />, label: "Mức độ ưu tiên", value: data.piority == 1 ? 'Cao' : 'Bình thường' },
    { icon: <PeopleAltRoundedIcon />, label: "Thành viên tham gia", value: data.members.length + ' Thành viên' },
    { icon: <ManageAccountsRoundedIcon />, label: "Quản lý dự án", value: data.leader.length + ' Quản lý' },
    { icon: <NotificationsActiveRoundedIcon />, label: "Nhóm Zalo thông báo", value: data.noti.name }
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      <div style={{ backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} >
        <div style={{ padding: '12px 16px' }}>
          <div className='text_1' style={{ paddingBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            Dự án: {data.name}
            <Chip label={f[0].name} size="small" color="primary" />
            <Chip label={data.status} size="small" color="primary" />
            <Project_ID_Update data={data} department={department} status={status} />
          </div>
          <p className='text_2_m' style={{ paddingBottom: 6 }}>  Dự án: {data.description} </p>
        </div>
        <Nav id={id} />
      </div>
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }} >
        <div style={{
          flex: 3,
          marginRight: '12px', display: 'flex', height: '100%', overflow: 'hidden', overflowY: 'auto', borderRadius: 8
        }} className="Wrap_Scroll_n" >
          {children}
        </div>
        <div style={{ flex: 1, display: 'flex' }}>
          <div
            style={{
              background: 'white',
              flex: 1,
              borderRadius: '8px',
              border: '1px solid var(--background_1)',
              padding: '16px',
            }}
          >
            {details.map((detail, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '16px',
                  color: '#6b7280',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'var(--main)',
                    fontSize: '24px',
                  }}
                >
                  {detail.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontWeight: 500,
                      fontSize: '14px',
                    }}
                  >
                    {detail.label}
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '16px',
                      color: '#111827',
                    }}
                  >
                    {detail.value}
                  </div>
                </div>
              </div>
            ))}
            <Report data={datatask} type={datatypetask} project={data} />
          </div>

        </div>
      </div>
    </div>
  );
}
