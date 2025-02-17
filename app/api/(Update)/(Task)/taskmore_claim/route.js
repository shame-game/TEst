import connectDB from '@/data/connectDB'
import Posttaskmore from '@/data/models/postTaskmore'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    await connectDB();

    const { id } = body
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

    // Kiểm tra xem checkdone có phần tử nào không
    if (task.checkdone.length != 0) {
      if (task.checkdone[task.checkdone.length - 1].status !== 0 && task.checkdone[task.checkdone.length - 1].status !== 1) {
        return NextResponse.json(
          { air: 1, mes: 'Trạng thái hiện tại của công việc không phù hợp để thực hiện thao tấc này!', data: null },
          { status: 401 }
        );
      } else {
        if (task.checkdone.some(t => t.doer == user.id && t.status == 1)) {
          return NextResponse.json(
            { air: 1, mes: 'Bạn đã xin thực hiện công việc này trước đó!', data: null },
            { status: 401 }
          );
        }
      }
    }

    // Nếu điều kiện đúng, thực hiện cập nhật
    const taskUpdate = await Posttaskmore.findByIdAndUpdate(
      id,
      {
        $push: { checkdone: { status: 1, at: new Date(), doer: user.id } }
      },
      { new: true } // Trả về tài liệu sau khi cập nhật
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