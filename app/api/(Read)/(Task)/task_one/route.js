import connectDB from '@/data/connectDB'
import PostProject from '@/data/models/postProject'
import PostTask from "@/data/models/postTask"
import PostUser from '@/data/models/postUser'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    const { task } = body
    let data;
    let mes = 'Lấy dữ liệu thành công'
    let status = 200
    await connectDB();
    data = await PostTask.findOne({ _id: task });
    if (!data) {
      data = []
      mes = 'Công việc không tồn tại hoặc đã bị xóa'
      status = 201
    } else {
      console.log(data, 2);

      let project = await PostProject.findOne({ _id: data.project })
      let doer = await PostUser.findOne({ _id: data.doer })
      if (!(project.leader.includes(user.id) || !project.members.includes(user.id))) {
        data = []
        mes = 'Không có quyền truy cập tài nguyên này'
        status = 201
      } else {
        data = data.toObject();
        data.project = { _id: project._id, name: project.name }
        data.doer = { _id: data.doer, name: doer.Name }
      }
    }
    return NextResponse.json({ air: status === 200 ? 2 : 1, mes, data }, { status });
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
