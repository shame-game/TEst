import connectDB from '@/data/connectDB'
import PostTasks from '@/data/models/postTask'
import Posttaskmore from '@/data/models/postTaskmore'
import PostUser from '@/data/models/postUser'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'
import mongoose from "mongoose";
const { ObjectId } = mongoose.Types;

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request)
    await connectDB();

    const { id, doer, point } = body
    const task = await Posttaskmore.findById(id);

    if (!task) {
      return NextResponse.json(
        { air: 1, mes: 'Công việc không tồn tại hoặc đã bị xóa!', data: null },
        { status: 401 }
      );
    }

    if (task.createdBy != user.id) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không phải người tạo công việc, không có quyền thực hiện thao tác này!', data: null },
        { status: 401 }
      );
    }

    if (!task.done) {
      return NextResponse.json(
        { air: 1, mes: 'Phải hoàn thành công việc trước khi duyệt hoàn thành', data: null },
        { status: 401 }
      );
    }

    if (!task.sub) {
      let v = await PostUser.findByIdAndUpdate({ _id: task.doer }, { $inc: { Point: task.point } })
    } else {
      let v = await PostTasks.findOneAndUpdate({ "subTask._id": new ObjectId(task.sub) },
        { $set: { "subTask.$.done": true } }
      )
      await PostUser.findByIdAndUpdate({ _id: task.doer }, { $inc: { Point: point } })
      if (point < task.point) {
        await PostUser.findByIdAndUpdate({ _id: task.createdBy }, { $inc: { Point: task.point - point } })
      }
    }

    const taskUpdate = await Posttaskmore.findByIdAndUpdate(
      id,
      { $push: { checkdone: { status: 4, at: new Date(), doer: doer } } },
      { new: true }
    );


    return NextResponse.json(
      { air: 2, mes: 'Công việc đã được duyệt hoàn thành!', data: taskUpdate },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}