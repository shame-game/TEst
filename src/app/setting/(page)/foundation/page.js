import { Found_Read_all } from "@/app/data";
import Main from "./ui/main";

export default async function Foundation() {
  const data = await Found_Read_all()
  return (
    <Main data={data} />
  );
}
