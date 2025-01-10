import Calendar_Wrap from '../ui/main';
import { Project_Read_User, Task_Read_User, Task_Read_Type, Task_Read_One } from '@/data/getdata';

export const metadata = {
  title: 'Digi Marketing - Calendar'
}

export default async function Page() {
  try {
    const [type, dataproject] = await Promise.all([Task_Read_Type(), Project_Read_User()]);
    let datatasks = await Task_Read_User(dataproject)
    let datatask = await Promise.all(
      datatasks.map((element) => (
        Task_Read_One(element._id)
      ))
    );
    const projectname = dataproject ? Array.from(new Set(dataproject.map((item) => item.name))) : [];
    return (
      <div
        style={{
          display: 'flex',
          height: '100%',
          borderRadius: 8,
          boxShadow: 'var(--box)',
          background: 'white',
        }}
      >
        <Calendar_Wrap
          initialYear={2025}
          initialMonth={1}
          events={dataproject}
          project={projectname}
          task={datatask}
          type={type}
        />
      </div>
    );
  } catch (error) {
    console.error('Error while loading data in Page:', error);
    return <p>Lỗi khi tải dữ liệu</p>;
  }
}
