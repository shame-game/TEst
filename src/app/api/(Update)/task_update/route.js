import connectDB from '@/config/database'
import PostTask from "@/models/postTask"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export const preferredRegion = process.env.area

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    await connectDB();

    const { id, name, doer, startDate, endDate, detail, foundation, notes } = body
    const taskupdate = await PostTask.findByIdAndUpdate(id, {
      name, doer, startDate, endDate, detail, foundation, notes
    }, { new: true });

    return NextResponse.json(
      { air: 2, mes: 'Cập nhật dữ liệu thành công', data: taskupdate },
      { status: 200 }
    );

  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}