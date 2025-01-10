import connectDB from '@/data/connectDB'
import PostGroup from "@/data/models/postGroup"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function PUT(request) {
  try {
    const { user, body } = await authenticate(request)
    await connectDB();
    // Lấy dữ liệu từ body
    const { _id, name, id, link } = body

    if (!_id || !name || !id || !link) {
      return NextResponse.json(
        { air: 1, mes: 'Thiếu dữ liệu', data: null },
        { status: 400 }
      )
    }
    // Kiểm tra quyền của người dùng
    if (user.role !== 'Quản lý') {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không có quyền cập nhật nhóm Zalo', data: null },
        { status: 403 }
      )
    }

    // Cập nhật prompt theo ID
    const updatedPrompt = await PostGroup.findByIdAndUpdate(_id, { name, id, link }, { new: true });

    if (!updatedPrompt) {
      return NextResponse.json(
        { air: 1, mes: 'Prompt không tồn tại', data: null },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { air: 2, mes: 'Cập nhật dữ liệu thành công', data: updatedPrompt },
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