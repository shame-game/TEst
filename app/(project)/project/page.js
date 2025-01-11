
import Course_sideBar from '../ui/main';
import { Project_Read_User, Dep_Read_All, Project_Read_Status, Re_Project_Read_User } from '@/data/getdata';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
export const dynamic = 'force-dynamic';
export default async function CoursePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const user = jwt.verify(token.value, process.env.JWT_SECRET)
  let data = await Project_Read_User()
  let department = await Dep_Read_All()
  let statusProject = await Project_Read_Status()
  return (
    <Course_sideBar datax={data} department={department} statusProject={statusProject} user={user} token={token} />
  );
}
