import { User_Read_All } from '@/data/getdata'
import UserList from '../ui/wraplist';

export default async function Page_Personnel() {
  let data = await User_Read_All()

  return (
    <div style={{ height: '100%', overflow: 'hidden', overflowY: 'auto' }} className='Wrap_Scroll_n'>
      <UserList data={data} />
    </div>
  );
}