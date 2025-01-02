import connectDB from '@/config/database'
import PostTask from "@/models/postTask"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export const preferredRegion = process.env.area

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    const { project, userId } = body
    let message = 'Lấy dữ liệu thành công'
    let status = 200
    await connectDB();
    let data = await PostTask.find({ project: project, doer: userId })
    return NextResponse.json(
      { air: status === 200 ? 2 : 1, mes: message, data },
      { status }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
