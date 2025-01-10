import connectDB from '@/data/connectDB'
import PostPrompt from "@/data/models/postPrompt"
import { NextResponse } from 'next/server'
import { authenticate } from '@/utils/authenticate'

export async function POST(request) {
  try {
    const { user } = await authenticate(request)
    let data
    let message = 'Lấy dữ liệu thành công'
    let status = 200
    await connectDB();
    data = await PostPrompt.find({})
    return NextResponse.json({ air: status === 200 ? 2 : 1, mes: message, data }, { status });
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}