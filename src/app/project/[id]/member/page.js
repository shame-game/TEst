import { Project_Read_One, User_Read_all } from "@/app/data"
import Main from "./main"
import { getFtoF } from "@/app/function"

export default async function Page({ params }) {
  const { id } = params
  const data = await Project_Read_One(id)
  const user = await User_Read_all()
  const members = getFtoF(data.members, user, '_id')
  const leader = getFtoF(data.leader, user, '_id')
  return (
    <div style={{ width: '100%', background: 'white', padding: 16 }}>
      <p className='text_2' style={{ borderBottom: '1px solid #ccc', paddingBottom: '8px', fontWeight: 'bold' }}>
        Thành viên trong dự án
      </p>
      <Main user={user} members={members} leader={leader} data={data} />
    </div>
  )
}
