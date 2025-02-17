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

    if (task.createdAt == user.id) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không thể xin thực hiện công việc của chính mình!', data: null },
        { status: 401 }
      );
    }

    if (task.doer) {
      return NextResponse.json(
        { air: 1, mes: 'Công việc này đã có người thực hiện', data: null },
        { status: 401 }
      );
    }

    // Kiểm tra xem checkdone có phần tử nào không
    if (task.checkdone.length == 0) {
      return NextResponse.json(
        { air: 1, mes: 'Người này đã hủy xin nhận việc hoặc công việc đã xóa', data: null },
        { status: 401 }
      );
    } else {
      if (!task.checkdone.some(t => t.doer == doer && t.status == 1)) {
        return NextResponse.json(
          { air: 1, mes: 'Bạn không thể duyệt người không tồn tại trong danh sách duyệt!', data: null },
          { status: 401 }
        );
      }
    }

    const taskUpdate = await Posttaskmore.findByIdAndUpdate(
      id,
      {
        $push: { checkdone: { status: 2, at: new Date(), doer: doer } },
        $set: { doer: doer }
      },
      { new: true }
    );

    return NextResponse.json(
      { air: 2, mes: 'Xin thực hiện công việc thành công', data: taskUpdate },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}