import PostTasks from "@/data/models/postTask"
import connectDB from "@/data/connectDB"
import Posttaskmore from "@/data/models/postTaskmore"
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'
import mongoose from "mongoose";
const { ObjectId } = mongoose.Types;

export async function POST(req) {
  try {
    const { user, body } = await authenticate(req)
    let { name, description, link, deadline, type, request, interest, contact, sub, idtask } = body
    let status;
    if (!name || !description || !deadline || !type || !contact || !request || !interest) {
      return NextResponse.json(
        { air: 1, mes: 'Thiếu dữ liệu', data: null },
        { status: 400 }
      );
    }
    let mes = 'Tạo mới công việc thành công, xin chờ quản lý duyệt!'
    if (user.id == '67623f92ff4cbf036c3ef47d') {
      status = true;
      mes = 'Tạo công việc mới thành công!'
    }
    else status = false
    let createdBy = user.id
    await connectDB();
    const newTask = new Posttaskmore({ name, description, link, deadline, type, contact, request, interest, status, createdBy, sub });
    const savedTool = await newTask.save();
    if (sub && idtask) {
      await PostTasks.findOneAndUpdate(
        { _id: idtask, "subTask._id": new ObjectId(sub) },
        { $set: { "subTask.$.publist": savedTool._id } },
        { new: true }
      );
    }

    return NextResponse.json({ air: 2, mes, data: savedTool }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
