import { Task_Read_Type } from "@/data/getdata";
import Main from "./ui/main";

export default async function Foundation() {
  const data = await Task_Read_Type()
  return (
    <Main dbprompt={data} />
  );
}
