import connectDB from '@/data/connectDB'
import Posttaskmore from "@/data/models/postTaskmore"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    const { _id } = body
    let data;
    let message = 'Lấy dữ liệu thành công'
    let status = 200
    await connectDB();
    data = await Posttaskmore.find({ _id });
    return NextResponse.json({ air: status === 200 ? 2 : 1, mes: message, data }, { status });
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
