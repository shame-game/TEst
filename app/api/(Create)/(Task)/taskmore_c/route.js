import connectDB from "@/data/connectDB"
import Posttaskmore from "@/data/models/postTaskmore"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(req) {
  try {
    const { user, body } = await authenticate(req)
    const { name, description, link, deadline, type, request, interest, contact } = body
    let status;
    if (!name || !description || !deadline || !type || !contact || !request || !interest) {
      return NextResponse.json(
        { air: 1, mes: 'Thiếu dữ liệu', data: null },
        { status: 400 }
      );
    }
    if (user.id != '675908b348ba4e249526f52a') status = 1
    else status = 0
    let checker = user.id
    await connectDB();
    const newTask = new Posttaskmore({ name, description, link, deadline, type, contact, request, interest, status, checker });
    const savedTool = await newTask.save();
    return NextResponse.json({ air: 2, mes: 'Tạo mới dữ liệu thành công', data: savedTool }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
