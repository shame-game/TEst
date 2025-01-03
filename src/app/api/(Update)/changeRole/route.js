import connectDB from '@/config/database'
import PostProject from '@/models/postProject'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export const preferredRegion = process.env.area

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request);
    await connectDB();
    const { targetUserId, role, projectId } = body;

    // Kiểm tra dữ liệu đầu vào
    if (!targetUserId || role === undefined || !projectId) {
      return NextResponse.json({ air: 1, mes: 'Thiếu dữ liệu', data: null }, { status: 400 });
    }

    // Lấy thông tin dự án
    const project = await PostProject.findOne({ _id: projectId });
    if (!project) {
      return NextResponse.json({ air: 1, mes: 'Dự án không tồn tại', data: null }, { status: 400 });
    }

    // Kiểm tra người dùng mục tiêu có trong dự án hay không
    const isLeader = project.leader.includes(targetUserId);
    const isMember = project.members.includes(targetUserId);

    if (!isLeader && !isMember) {
      return NextResponse.json({ air: 1, mes: 'Người dùng không thuộc dự án', data: null }, { status: 404 });
    }

    // Xử lý thay đổi quyền
    if (role === 1) {
      // Đổi thành Leader
      if (isLeader) {
        return NextResponse.json({ air: 1, mes: 'Người dùng đã là leader', data: null }, { status: 400 });
      }
      await PostProject.findOneAndUpdate(
        { _id: projectId },
        {
          $addToSet: { leader: targetUserId },
          $pull: { members: targetUserId }
        },
        { new: true }
      );
    } else if (role === 2) {
      // Đổi thành Member
      if (isMember) {
        return NextResponse.json({ air: 1, mes: 'Người dùng đã là member', data: null }, { status: 400 });
      }
      await PostProject.findOneAndUpdate(
        { _id: projectId },
        {
          $addToSet: { members: targetUserId },
          $pull: { leader: targetUserId }
        },
        { new: true }
      );
    } else {
      return NextResponse.json({ air: 1, mes: 'Role không hợp lệ', data: null }, { status: 400 });
    }

    // Trả về dự án cập nhật
    const updatedProject = await PostProject.findOne({ _id: projectId });
    return NextResponse.json({ air: 2, mes: 'Cập nhật quyền thành công', data: updatedProject }, { status: 200 });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    );
  }
}
