import { Noti_Read_All, Project_Read_One, User_Read_All } from "@/data/getdata"
import Main from "./main"
import { getFtoF } from "@/function"

export default async function Page({ params }) {
  const { id } = await params
  const data = await Project_Read_One(id)
  const user = await User_Read_All()
  const members = getFtoF(data.members, user, '_id')
  const leader = getFtoF(data.leader, user, '_id')
  const noti = await Noti_Read_All()
  return (
    <div style={{ width: '100%', background: 'white', padding: 16 }}>
      <Main user={user} members={members} leader={leader} data={data} noti={noti} />
    </div>
  )
}
