export const dynamic = 'force-dynamic';

import { Project_Read_User, Task_Read_User, Task_Read_One, Task_Read_Type, Found_Read_All, User_Read_All, Prompt_Read_All } from "@/data/getdata"
import Grid from '@mui/material/Unstable_Grid2';
import Box from '@mui/material/Box';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import Task_table from "./ui/main";

export default async function Task_root() {
  const cookieStore = await cookies();
  const token = cookieStore.get('dm_id');
  const user = jwt.verify(token.value, process.env.JWT_SECRET)
  const [project, taskType, found, users, prompt] = await Promise.all([
    Project_Read_User(),
    Task_Read_Type(),
    Found_Read_All(),
    User_Read_All(),
    Prompt_Read_All()
  ])
  const task = await Task_Read_User(project)
  console.log(task);
  
  const fulltask = await Promise.all(
    task.map((element) => (
      Task_Read_One(element._id)
    ))
  );
  let g = [[], [], []]
  fulltask ? fulltask.forEach(e => {
    if (e.checkerDone) {
      g[0] = g[0].concat(e)
    } else if (e.doerDone) {
      g[1] = g[1].concat(e)
    } else {
      g[2] = g[2].concat(e)
    }
  }) : fulltask = []


  return (
    <Grid container spacing={2} sx={{ m: -1, height: '100%', overflow: 'hidden', overflowY: 'auto', alignContent: 'start' }} className='Wrap_Scroll_n'>
      <Grid xs={3} sx={{ position: 'relative' }}>
        <Box_2_Student session='Tổng công việc' value={fulltask.length} context='Tổng số công việc đã tạo' color='var(--main)' status={true} />
      </Grid>
      <Grid xs={3} sx={{ position: 'relative' }}>
        <Box_2_Student session='Đã kiểm duyệt' value={g[0].length} context='Tổng số công việc đã kiểm duyệt' color='#38d200' />
      </Grid>
      <Grid xs={3} sx={{ position: 'relative' }}>
        <Box_2_Student session='Đã hoàn thành' value={g[1].length} context='Tổng số công việc hoàn thành chưa duyệt' color='#f5a623' />
      </Grid>
      <Grid xs={3} sx={{ position: 'relative' }}>
        <Box_2_Student session='Đang thực hiện' value={g[2].length} context='Tổng số công việc đang thực hiện' color='#0073e6' />
      </Grid>
      <Grid xs={12} sx={{ p: 1 }}>
        <Task_table dataTasks={fulltask} dataProject={project} dataTaskType={taskType} token={token.value}
          user={user} users={users} dataFound={found} prompt={prompt} />
      </Grid>
    </Grid>
  )
}

function Box_2_Student({ session, value, context, color, status }) {
  return (
    <>
      <Box sx={{ borderRadius: 2, border: 'thin solid var(--border)', p: 2, bgcolor: 'var(--bg_1)', position: 'relative', overflow: 'hidden' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ position: 'relative', zIndex: 1, color: status ? 'white' : 'var(--text)' }}>
          <div style={{ display: "flex", flexDirection: 'column', justifyContent: 'space-between', height: '100%', color: 'inherit' }}>
            <p className="text_4_m" style={{ color: 'inherit' }}> {session} </p>
            <p className="text_1_s" style={{ margin: '3px 0', color: 'inherit' }}>{value}</p>
            <p className="text_4_m" style={{ color: 'inherit' }}>{context}</p>
          </div>
        </Box>
        <div style={{ width: status ? '100%' : 5, background: `${color}`, position: 'absolute', top: 0, right: 0, height: '100%', zIndex: 0, transition: 'all .2s linear' }}></div>
      </Box>
    </>
  );
};