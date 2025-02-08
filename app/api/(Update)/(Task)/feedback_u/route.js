import PostTask from "@/data/models/postTask";
import { authenticate } from "@/utils/authenticate";
import { NextResponse } from "next/server";
import connectDB from "@/data/connectDB";
import mongoose from "mongoose";
const { ObjectId } = mongoose.Types;

export async function PUT(request) {
  try {
    const { user, body } = await authenticate(request);
    const { id, data } = body;
    // Kết nối database
    await connectDB();
    // // Tạo object $set
    // const setObject = {};
    // for (const [key, value] of Object.entries(updateFields)) {
    //   setObject[`subTask.$.${key}`] = value;
    // }

    // Cập nhật subtask
    let updated = await PostTask.findOneAndUpdate(
      { "subTask.feedback._id": new ObjectId(id) },
      { $set: { "subTask.$[outer].feedback.$[inner]": data } },
      {
        new: true,
        arrayFilters: [
          { "outer.feedback._id": new ObjectId(id) },
          { "inner._id": new ObjectId(id) }
        ]
      }
    );

    if (!updated) {
      return NextResponse.json(
        { air: 0, mes: "Không tìm thấy document hoặc subtask", data: null },
        { status: 404 }
      );
    }

    // Trả về kết quả thành công
    return NextResponse.json(
      { air: 2, mes: "Chỉnh sửa thành công", data: updated },
      { status: 200 }
    );
  } catch (error) {
    // Xử lý lỗi
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: 500 }
    );
  }
}
