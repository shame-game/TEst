export const dynamic = 'force-dynamic';

import Tool_Create from '../ui/main';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { Tool_Read_All } from '@/data/getdata'

export default async function ToolPage() {
  let data = await Tool_Read_All()
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const user = jwt.verify(token.value, process.env.JWT_SECRET)

  return (
    <>
      <Tool_Create data={data} user={user} />
    </>
  );
}