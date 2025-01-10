import connectDB from '@/data/connectDB'
import PostTask from "@/data/models/postTask"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    const { project } = body
    if (!Array.isArray(project) || project.length === 0) {
      return NextResponse.json(
        { air: 1, mes: 'Không có dự án nào được cung cấp', data: [] },
        { status: 200 }
      );
    }
    let data = []
    let message = 'Lấy dữ liệu thành công'
    let status = 200
    const taskQuery = [];
    const leaderProjectIds = project
      .filter((p) => p.leader.includes(user.id))
      .map((p) => p._id);

    const memberProjectIds = project
      .filter((p) => p.members.includes(user.id))
      .map((p) => p._id);
    await connectDB();
    if (leaderProjectIds.length > 0) {
      taskQuery.push({
        project: { $in: leaderProjectIds },
      });
    }
    if (memberProjectIds.length > 0) {
      taskQuery.push({
        project: { $in: memberProjectIds },
        doer: user.id,
      });
    }
    const tasks = await PostTask.find({ $or: taskQuery }, { _id: 1 });

    return NextResponse.json(
      { air: 2, mes: 'Lấy dữ liệu thành công', data: tasks },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
