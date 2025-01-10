import { Found_Read_All } from "@/data/getdata";
import Main from "./ui/main";

export default async function Foundation() {
  const data = await Found_Read_All()
  return (
    <Main data={data} />
  );
}
