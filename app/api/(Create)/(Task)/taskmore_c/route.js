import connectDB from "@/data/connectDB"
import Posttaskmore from "@/data/models/postTaskmore"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(req) {
  try {
    const { user, body } = await authenticate(req)
    const { name, description, link, deadline, type, contact, request, interest } = body
    if (!name || !description || !link || !deadline || !type || !contact || !request || !interest) {
      return NextResponse.json(
        { air: 1, mes: 'Thiếu dữ liệu', data: null },
        { status: 400 }
      );
    }
    checker = user
    await connectDB();
    let status = 0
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
