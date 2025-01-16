import connectDB from '@/data/connectDB';
import Postnoti from '@/data/models/postNoti';
import { authenticate } from '@/utils/authenticate';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    // Xác thực người dùng
    const { user, body } = await authenticate(request);
    await connectDB();

    // Giải nén và kiểm tra các tham số bắt buộc
    const { userId, projectId, frequency, time, dayOfWeek = null, dayOfMonth = null } = body;
    if (!userId || !projectId || !time || !frequency) {
      return NextResponse.json({ air: 1, mes: 'Thiếu dữ liệu bắt buộc', data: [] }, { status: 400 });
    }
    if (frequency == 'none' || !frequency) {
      await Postnoti.findOneAndDelete({ userId, projectId });
      return NextResponse.json({ air: 2, mes: 'Đã xóa thành công', data: [] }, { status: 200 })
    }
    // Nếu không có quyền quản lý, trả về lỗi
    if (user.role !== 'Quản lý') {
      return NextResponse.json({ air: 1, mes: 'Bạn không có quyền tạo hoặc chỉnh sửa tool', data: [] }, { status: 403 });
    }

    // Tìm tài liệu dựa trên userId và projectId
    let noti = await Postnoti.findOne({ userId, projectId });

    if (noti) {
      // Nếu tài liệu tồn tại, cập nhật giá trị mới
      noti.frequency = frequency;
      noti.time = time;
      noti.dayOfWeek = dayOfWeek; // Nếu dayOfWeek không tồn tại, sẽ được đặt là null
      noti.dayOfMonth = dayOfMonth; // Nếu dayOfMonth không tồn tại, sẽ được đặt là null
      noti = await noti.save(); // Lưu lại tài liệu đã cập nhật
    } else {
      // Nếu tài liệu không tồn tại, tạo mới
      noti = new Postnoti({
        userId,
        projectId,
        frequency,
        time,
        dayOfWeek,
        dayOfMonth,
      });
      noti = await noti.save();
    }

    // Trả về thông báo thành công
    return NextResponse.json({ air: 2, mes: 'Dữ liệu đã được xử lý thành công', data: noti }, { status: 200 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { air: 0, mes: error.message || 'Lỗi không xác định', data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    );
  }
}

