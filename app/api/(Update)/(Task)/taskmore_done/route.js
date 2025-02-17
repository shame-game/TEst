import connectDB from '@/data/connectDB'
import Posttaskmore from '@/data/models/postTaskmore'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    await connectDB();

    const { id, doer } = body
    const task = await Posttaskmore.findById(id);

    if (!task) {
      return NextResponse.json(
        { air: 1, mes: 'Công việc không tồn tại hoặc đã bị xóa!', data: null },
        { status: 401 }
      );
    }

    if (task.createdBy == user.id) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không thể hoàn thành công việc chính mình', data: null },
        { status: 401 }
      );
    }

    if (task.doer != user.id) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không phải người thực hiện, không có quyền thực hiện thao tác này!', data: null },
        { status: 401 }
      );
    }

    if (task.done) {
      return NextResponse.json(
        { air: 1, mes: 'Công việc này đã được đánh dấu là hoàn thành', data: null },
        { status: 401 }
      );
    }

    const taskUpdate = await Posttaskmore.findByIdAndUpdate(
      id,
      {
        $set: { done: true },
        $push: { checkdone: { status: 3, at: new Date(), doer: doer } }
      },
      { new: true }
    );


    return NextResponse.json(
      { air: 2, mes: 'Hoàn hành', data: taskUpdate },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}