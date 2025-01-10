import connectDB from '@/data/connectDB'
import PostProject from '@/data/models/postProject'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { user } = await authenticate(request)
    let data = []
    let message = 'Lấy dữ liệu thành công'
    let status = 200
    await connectDB();
    data = await PostProject.find({ $or: [{ leader: user.id }, { members: user.id }] }, {
      _id: 1, name: 1, piority: 1, members: 1, leader: 1, createdAt: 1, status: 1, department: 1,
      description: 1, noti: 1
    });
    return NextResponse.json({ air: status === 200 ? 2 : 1, mes: message, data }, { status });
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}



