import { Project_Read_One, Project_Read_Task, User_Read_all } from "@/app/data"
import Progress from "./ui/press"
import WorkDistributionChart from "./ui/mtask"
import { getFtoF } from '@/app/function';
export default async function Page({ params }) {
  const { id } = params
  const data = await Project_Read_One(id)
  const task = await Project_Read_Task(id)
  const user = await User_Read_all()
  const members = getFtoF(data.members, user, '_id')
  const leader = getFtoF(data.leader, user, '_id')
  return (
    <div style={{ width: '100%' }}>
      <Progress tasks={task} />
      <WorkDistributionChart tasks={task} leader={leader} members={members} />
    </div>
  )
}
