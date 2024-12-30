import connectDB from '@/config/database'
import PostTask from "@/models/postTask"
import PostTaskcategories from '@/models/postTaskcategories'
import PostProject from '@/models/postProject'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export const preferredRegion = process.env.area

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)


    const { res } = body
    let data = []
    let message = 'Lấy dữ liệu thành công'
    let status = 200
    await connectDB();
    const leaderData = await PostProject.find({ leader: { $in: user.id } });
    const memberData = await PostProject.find({ members: { $in: user.id } });
    data = data.concat(leaderData)
    data = data.concat(memberData)
    if (res == 2) return NextResponse.json({ air: status === 200 ? 2 : 1, mes: message, data }, { status })
    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ success: true, message: 'Bạn không tham gia bất kì dự án nào', tasks: [] });
    }
    const projectIds = data.map((item) => item._id);
    const tasks = await PostTask.find({ project: { $in: projectIds } });
    return NextResponse.json(
      { air: status === 200 ? 2 : 1, mes: message, data: tasks },
      { status }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
