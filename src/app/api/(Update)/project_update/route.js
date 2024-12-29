import connectDB from '@/config/database';
import PostProject from "@/models/postProject";
import { authenticate } from '@/utils/authenticate';
import { NextResponse } from 'next/server';

export const preferredRegion = process.env.area;

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request); // Xác thực người dùng
    await connectDB();

    // Lấy dữ liệu từ request
    const { id, name, department, piority, status, description } = body;

    // Cập nhật thông tin dự án
    const projectUpdate = await PostProject.findByIdAndUpdate(
      id,
      {
        name,
        department,
        piority,
        status,
        description,
      },
      { new: true } // Trả về tài liệu đã cập nhật
    );

    // Nếu không tìm thấy dự án, trả về lỗi
    if (!projectUpdate) {
      return NextResponse.json(
        { air: 0, mes: 'Dự án không tồn tại', data: null },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { air: 2, mes: 'Cập nhật dữ liệu thành công', data: projectUpdate },
      { status: 200 }
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    );
  }
}
