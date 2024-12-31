import { Project_Read_One, Project_Read_Task, User_Read_all, Task_Read_Type } from "@/app/data"
import Progress from "./ui/press"
import WorkDistributionChart from "./ui/mtask"
import { getFtoF } from '@/app/function';
import Check from "./ui/check";

export default async function Page({ params }) {
  const { id } = params
  const data = await Project_Read_One(id)
  const tasks = await Project_Read_Task(id)
  const subtask = tasks.flatMap(task => task.subTask || [])
  const user = await User_Read_all()
  const members = getFtoF(data.members, user, '_id')
  const leader = getFtoF(data.leader, user, '_id')
  let type = await Task_Read_Type()
  return (
    <div style={{ width: '100%' }}>
      <Progress subtask={subtask} />
      <WorkDistributionChart tasks={tasks} leader={leader} members={members} type={type} subtask={subtask} />
      <Check tasks={tasks} />
    </div>
  )
}
