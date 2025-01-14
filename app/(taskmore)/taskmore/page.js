export const dynamic = 'force-dynamic';

import { Task_Read_More, Task_Read_Type } from "@/data/getdata";
import Main from "../ui/main";
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export default async function TaskMore() {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const user = jwt.verify(token.value, process.env.JWT_SECRET)
  const data = await Task_Read_More()
  const type = await Task_Read_Type()
  return (
    <Main data={data} type={type} user={user}/>
  );
}
