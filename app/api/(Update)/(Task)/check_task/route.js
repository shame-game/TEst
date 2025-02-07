import PostTask from "@/data/models/postTask";
import { authenticate } from "@/utils/authenticate";
import { NextResponse } from "next/server";
import connectDB from "@/data/connectDB";
import PostProject from "@/data/models/postProject";

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request);
    const { _id } = body;

    await connectDB();
    const document = await PostTask.findOne({ _id });

    if (!document) {
      return NextResponse.json(
        { air: 0, mes: "Công việc này không tồn tại hoặc đã bị xóa!", data: null },
        { status: 404 }
      );
    }

    const project = await PostProject.findOne({ _id: document.project })

    if (!project.leader.includes(user.id)) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không có quyền thực hiện tạo tác này', data: { sub: document.subTask.filter(t => t._id == _id)[0], project: project.name, checker: user.user.Name } },
        { status: 404 }
      );
    }

    if (!project.members.includes(user.id) && !project.leader.includes(user.id)) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không có quyền truy cập công việc này', data: null },
        { status: 404 }
      );
    }

    if (document.checkerDone) {
      return NextResponse.json(
        { air: 1, mes: "Không thể duyệt thì công việc này đã được duyệt trước đó", data: { sub: document.subTask.filter(t => t._id == _id)[0], project: project.name, checker: user.user.Name } },
        { status: 404 }
      );
    }

    // Cập nhật subtask
    const updated = await PostTask.updateOne(
      { _id },
      { $set: { checkerDone: true } }
    );

    if (!updated) {
      return NextResponse.json(
        { air: 1, mes: "Không thể cập nhật dữ liệu", data: null },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { air: 2, mes: "Cập nhật thành công", data: { sub: updated.subTask.filter(t => t._id == _id)[0], project: project.name, checker: user.user.Name } },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: 500 }
    );
  }
}
