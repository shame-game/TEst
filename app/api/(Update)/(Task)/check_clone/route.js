import PostTask from "@/data/models/postTask";
import { authenticate } from "@/utils/authenticate";
import { NextResponse } from "next/server";
import connectDB from "@/data/connectDB";
import PostProject from "@/data/models/postProject";
import mongoose from "mongoose";
const { ObjectId } = mongoose.Types;

export async function POST(request) {
  try {
    const { user, body } = await authenticate(request);

    const { subId, point, status } = body;
    if (!ObjectId.isValid(subId)) {
      console.log("subId không hợp lệ để convert sang ObjectId");
    }

    await connectDB();
    const document = await PostTask.findOne({ "subTask._id": new ObjectId(subId) });


    if (!document) {
      return NextResponse.json(
        { air: 1, mes: "Công việc này không tồn tại hoặc đã bị xóa!", data: null },
        { status: 404 }
      );
    }

    const project = await PostProject.findOne({ _id: document.project })

    if (!project.members.includes(user.id) && !project.leader.includes(user.id)) {
      return NextResponse.json(
        { air: 1, mes: 'Bạn không có quyền truy cập công việc này', data: null },
        { status: 404 }
      );
    }

    if (!project.leader.includes(user.id)) {
      return NextResponse.json(
        { air: 2, mes: 'Bạn không có quyền thực hiện tạo tác này', data: { sub: document.subTask.filter(t => t._id == subId)[0], project: project.name } },
        { status: 404 }
      );
    }



    const subTask = document.subTask.find(
      (task) => task._id.toString() === subId
    );
    let updated;
    if (subTask.checkdone.length != 0) {
      if (subTask.checkdone[subTask.checkdone.length - 1].status) {
        if (status) {
          return NextResponse.json(
            { air: 2, mes: "Không thể duyệt thì công việc này đã được duyệt trước đó", data: { sub: document.subTask.filter(t => t._id == subId)[0], project: project.name } },
            { status: 404 }
          );
        } else {
          updated = await PostTask.findOneAndUpdate(
            { "subTask._id": new ObjectId(subId) },
            { $push: { "subTask.$.checkdone": { point: point, checkBy: user.id, status: status } } },
            { new: true }
          );
        }
      } else {
        if (!status) {
          return NextResponse.json(
            { air: 2, mes: "Không thể hủy duyệt vì công việc này đã hủy", data: { sub: document.subTask.filter(t => t._id == subId)[0], project: project.name } },
            { status: 404 }
          );
        } else {
          updated = await PostTask.findOneAndUpdate(
            { "subTask._id": new ObjectId(subId) },
            { $push: { "subTask.$.checkdone": { point: point, checkBy: user.id, status: status } } },
            { new: true }
          );
        }
      }
    } else {
      if (!status) {
        return NextResponse.json(
          { air: 2, mes: "Không thể hủy duyệt vì công việc này chưa được duyệt", data: { sub: document.subTask.filter(t => t._id == subId)[0], project: project.name } },
          { status: 404 }
        );
      } else {
        updated = await PostTask.findOneAndUpdate(
          { "subTask._id": new ObjectId(subId) },
          { $push: { "subTask.$.checkdone": { point: point, checkBy: user.id, status: status } } },
          { new: true }
        );
      }
    }

    if (!updated) {
      return NextResponse.json(
        { air: 0, mes: "Không thể cập nhật dữ liệu", data: null },
        { status: 500 }
      );
    } 

    if (!subTask.publist) {
      let v = await PostUser.findByIdAndUpdate({ _id: subTask.doer }, { $inc: { Point: point } })
    }

    return NextResponse.json(
      { air: 2, mes: "Cập nhật thành công", data: { sub: updated.subTask.filter(t => t._id == subId)[0], project: project.name, user } },
      { status: 200 }
    );
  } catch (error) {
    console.log(error.message);
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: 500 }
    );
  }
}

