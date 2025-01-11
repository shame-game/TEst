import { Task_Read_More, Task_Read_Type } from "@/data/getdata";
import Main from "../ui/main";


export default async function TaskMore() {
  const data = await Task_Read_More()
  const type = await Task_Read_Type()
  return (
    <Main data={data} type={type}/>
  );
}
