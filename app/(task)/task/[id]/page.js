export const dynamic = 'force-dynamic';
import styles from "./checker.module.css";
import { cookies } from 'next/headers';
import fetchApi from "@/utils/fetchApi";
import jwt from 'jsonwebtoken';
import { Logout, Close } from "./logout";
import Link from "next/link";

export default async function Page({ params }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const user = jwt.verify(token.value, process.env.JWT_SECRET)

  let { id } = await params
  id = id.split('_')
  let icon = true
  let messenger = 'Đã duyệt công việc thành công'
  let mes = ["Trống", "Trống", "Trống", "Trống", "Trống"]

  if (id[0] == 'sub') {
    let g = await fetchApi('/check_clone', { method: 'POST', body: { subId: id[1], source: 1 } })
    console.log(g);
    
    if (g.air) {
      if (g.air != 2) {
        messenger = g.mes
        icon = false
        mes = ["Trống", "Trống", "Trống", "Trống", "Trống"]
      } else {
        messenger = g.mes
        icon = false
        g = g.data
        let day = g.sub.startDate == g.sub.endDate ? `Trong ngày ${g.sub.endDate}` : `${g.sub.startDate} - ${g.sub.endDate}`
        mes = [g.project, g.sub.name, g.sub.doer.name, day, g.checker]
      }
    } else {
      let day = g.sub.startDate == g.sub.endDate ? `Trong ngày ${g.sub.endDate}` : `${g.sub.startDate} - ${g.sub.endDate}`
      mes = [g.project, g.sub.name, g.sub.doer.name, day, g.checker]
    }
  } else {
    let t = await fetch(`${process.env.URL}/api/task_one`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token.value}`,
      },
      body: JSON.stringify({ source: 1, task: id[1] })
    })
    console.log(t);
    
    t = await t.json()
    if (t.air != 2) {
      messenger = t.mes
      icon = false
      mes = ["Trống", "Trống", "Trống", "Trống", "Trống"]
    } else {
      let g = await fetchApi('/check_task', { method: 'POST', body: { _id: id[1], source: 1 } })
      console.log(g);
      
      if (g.air) {
        if (g.air != 2) {
          messenger = g.mes
          icon = false
        } else {
          messenger = g.mes
          icon = false
        }
      } else { icon = true }
      let day = t.data.startDate == t.data.endDate ? `Trong ngày ${t.data.endDate.split('T')[0]}` : `${t.data.startDate.split('T')[0]} - ${t.data.endDate.split('T')[0]}`
      mes = [t.data.project.name, t.data.name, t.data.doer.name, day]
    }
  }

  return (
    <div style={{ marginRight: 70, width: 'calc(100% - 70px)', height: '100%' }}>

      <div style={{
        margin: '0 auto ', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        width: 600, background: 'white', borderRadius: 8, boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px', maxWidth: '100%'
      }}>
        <div className="text_4_m">
          Bạn đang đăng nhập với tên <strong>{user.user.Name}</strong>
          <Logout />
        </div>
        {icon ? <div className={`${styles.successIcon} ${styles.success}`}>
          <div className={styles.successCircularLineLeft}></div>
          <span className={styles.successLineTip}></span>
          <span className={styles.successLineLong}></span>
          <div className={styles.successRing}></div>
          <div className={styles.successFix}></div>
          <div className={styles.successCircularLineRight}></div>
        </div> :
          <div
            className={`${styles.swal2Icon} ${styles.swal2Error} ${styles.swal2IconShow}`}
            style={{ display: "flex" }}
          >
            <span className={styles.swal2XMark}>
              <span className={`${styles.swal2XMarkLine} ${styles.swal2XMarkLineLeft}`} />
              <span className={`${styles.swal2XMarkLine} ${styles.swal2XMarkLineRight}`} />
            </span>
          </div>
        }

        <p className="text_1" style={{ fontSize: 36, marginBottom: 8 }}>{icon ? 'Thành công!' : 'Lỗi!'}</p>
        <p className="text_3_m">{messenger}</p>
        <div style={{ borderTop: 'thin solid #c6c6c6', width: '80%', margin: '16px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 0' }}>
          <div>
            <p className="text_3" style={{ textAlign: 'center', marginBottom: 3 }}>Dự án</p>
            <p className="text_3_m" style={{ textAlign: 'center' }}>{mes[0]}</p>
          </div>
          <div>
            <p className="text_3" style={{ textAlign: 'center', marginBottom: 3 }}>Tên công việc</p>
            <p className="text_3_m" style={{ textAlign: 'center' }}>{mes[1]}</p>
          </div>
          <div>
            <p className="text_3" style={{ textAlign: 'center', marginBottom: 3 }}>Thời gian làm</p>
            <p className="text_3_m" style={{ textAlign: 'center' }}>{mes[3]}</p>
          </div>
          <div>
            <p className="text_3" style={{ textAlign: 'center', marginBottom: 3 }}>Người thực hiện</p>
            <p className="text_3_m" style={{ textAlign: 'center' }}>{mes[2]}</p>
          </div>
        </div>
        <div style={{ borderTop: 'thin solid #c6c6c6', width: '80%', margin: '16px auto 0 auto', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: 12, paddingTop: 16 }}>
          <Close />
          <Link href={'/'}>
            <div style={{ padding: '8px 12px', borderRadius: 3, background: 'var(--main)', color: 'white', cursor: 'pointer' }}>
              Đi tới trang chính
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
