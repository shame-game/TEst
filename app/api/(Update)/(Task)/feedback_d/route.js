import PostTask from '@/data/models/postTask'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'
import connectDB from "@/data/connectDB"
import mongoose from 'mongoose'
const { ObjectId } = mongoose.Types

export async function DELETE(request) {
  try {
    // Xác thực request
    const { user, body } = await authenticate(request)
    const { id } = body
    // Kết nối DB
    await connectDB()
    let updated = await PostTask.findOneAndUpdate(
      { "subTask.feedback._id": new ObjectId(id) },
      { $pull: { "subTask.$[].feedback": { _id: new ObjectId(id) } } },
      { new: true }
    );

    // Nếu không tìm thấy document
    if (!updated) {
      return NextResponse.json(
        { air: 0, mes: 'Không tìm thấy dữ liệu', data: null },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { air: 2, mes: 'Xóa thành công', data: updated },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    )
  }
}
