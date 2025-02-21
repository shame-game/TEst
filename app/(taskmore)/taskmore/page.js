export const dynamic = 'force-dynamic';

import { Task_Read_More, Task_Read_More_One, Task_Read_Type, User_Read_All } from "@/data/getdata";
import Main from "../ui/main";
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export default async function TaskMore() {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const user = jwt.verify(token.value, process.env.JWT_SECRET)
  const data = await Task_Read_More()
  const type = await Task_Read_Type()
  const users = await User_Read_All()
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1)
  for (let i in data) { data[i] = await Task_Read_More_One(data[i]._id) }

  let f = data.filter(t => t.status && !t.doer && t.createdBy != user.id && yesterday <= new Date(t.deadline) && !t.checkdone.some(t => t.doer == user.id && t.status == 1))
  console.log(f);

  return (
    <Main data={data} type={type} user={user} datauser={users} f={f} />
  );
}
