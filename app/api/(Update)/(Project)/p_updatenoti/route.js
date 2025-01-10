import connectDB from '@/data/connectDB'
import PostProject from '@/data/models/postProject'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    // Xác thực token + lấy body
    const { user, body } = await authenticate(request);
    await connectDB();

    // Lấy _id (projectId) và noti từ body
    const { id, noti } = body;

    // Kiểm tra input tối thiểu
    if (!id || !noti) {
      return NextResponse.json(
        { air: 1, mes: 'Thiếu dữ liệu _id hoặc noti', data: null },
        { status: 400 }
      );
    }

    // Tìm project cần cập nhật
    const project = await PostProject.findOneAndUpdate(
      { _id: id },
      // $set: nếu chưa có trường noti sẽ thêm mới,
      // nếu đã có rồi thì update với giá trị mới
      { $set: { noti: noti } },
      { new: true } // trả về document sau khi cập nhật
    );

    // Nếu không tìm thấy project, báo lỗi
    if (!project) {
      return NextResponse.json(
        { air: 1, mes: 'Dự án không tồn tại', data: null },
        { status: 404 }
      );
    }

    // Cập nhật thành công -> trả về project mới
    return NextResponse.json(
      { air: 2, mes: 'Cập nhật noti thành công', data: project },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    );
  }
}
