import fetchApi from '@/utils/API_suport/fetchData';
import Calendar_Wrap from './ui/Calendar_Read/Calendar_Wrap';

export default async function Page() {
  let datatasks;
  let type;
  let projectname;
  let dataproject;
  try {
    dataproject = await fetchApi('/project', { method: 'POST', cache: 'no-store', body: { source: 1 } })
  } catch (error) { dataproject = [] }
  try {
    type = await fetchApi('/task_type', { method: 'POST', body: { source: 1 } })
  } catch (error) { type = [] }
  try {
    datatasks = await fetchApi('/task', { method: 'POST', cache: 'no-store', body: { source: 1 } })
  } catch (error) { datatasks = [] }
  if (!projectname) projectname = []
  if (!datatasks) datatasks = []
  if (dataproject) projectname = Array.from(new Set(dataproject.map((item) => item.name)))

  return (
    <div style={{ display: 'flex', height: '100%', borderRadius: 8, boxShadow: 'var(--box)', background: 'white' }}>
      <Calendar_Wrap initialYear={2025} initialMonth={1} events={dataproject} project={projectname} task={datatasks} type={type} />
    </div>
  );
}
