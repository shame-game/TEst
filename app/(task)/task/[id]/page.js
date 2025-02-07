// app/[id]/page.js
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import CheckerClient from "./checkclient";

export const dynamic = 'force-dynamic';

export default async function Page({ params }) {
  // Lấy token từ cookies (chạy ở server)
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get("dm_id");
  const token = tokenCookie?.value ?? null;
  const { id } = await params
  // Decode hoặc verify token ở server để tránh lộ JWT_SECRET
  let user = null;
  if (token) {
    try {
      user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      console.error("Token verification error:", error);
      // Xử lý token sai hoặc hết hạn nếu cần
    }
  }

  // Trả token (nếu cần) và user sang client component qua props
  // user ở đây có cấu trúc { user: { Name: "...", ... }, ... } tuỳ JWT
  return <CheckerClient id={id} token={token} user={user} />;
}
