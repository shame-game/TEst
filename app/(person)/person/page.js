import UserList from '../ui/wraplist/index';
import { dataUser } from '@/data/user';

export default async function Page_Personnel() {
  let data = await dataUser();

  return (
    <div style={{ height: '100%', overflow: 'hidden', overflowY: 'auto' }} className='Wrap_Scroll_n'>
      <UserList data={data} />
    </div>
  );
}