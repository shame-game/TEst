export const dynamic = 'force-dynamic';

import { Project_Read_One, Project_Read_Task, Task_Read_All, Task_Read_Type, User_Read_All } from "@/data/getdata"
import Progress from "./ui/press"
import WorkDistributionChart from "./ui/mtank"
import Check from "./ui/check";
import { getFtoF } from '@/function';
import { cookies } from 'next/headers';

export default async function Page({ params }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const { id } = await params


  const data = await Project_Read_One(id)
  const tasks = await Project_Read_Task(id)
  const subtasks = tasks.flatMap((task) =>
    task.subTask.map((subTask) => ({ ...subTask, parentTaskId: task._id, parenTaskName: task.name }))
  );
  const user = await User_Read_All()
  const members = getFtoF(data.members, user, '_id')
  const leader = getFtoF(data.leader, user, '_id')
  let type = await Task_Read_Type()
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Progress subtask={subtasks} />
      <WorkDistributionChart user={user} tasks={tasks} leader={leader} members={members} type={type} subtask={subtasks} />
      <Check tasks={tasks} subtasks={subtasks} token={token.value} />
    </div>
  )
}
