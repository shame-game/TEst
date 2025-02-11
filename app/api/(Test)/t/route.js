import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/data/connectDB";
import PostTask from "@/data/models/postTask";

export async function POST() {
  try {
    await connectDB();

    // Lấy tất cả PostTask (dạng plain object)
    const tasks = await PostTask.find({}).lean();
    let countChanged = 0;

    // Duyệt qua từng PostTask
    for (const task of tasks) {
      let hasChanged = false;

      // Kiểm tra mảng subTask
      if (Array.isArray(task.subTask) && task.subTask.length > 0) {
        for (let i = 0; i < task.subTask.length; i++) {
          const sub = task.subTask[i];

          // Chỉ chuyển kiểu dữ liệu nếu hiện tại 'done' đang là chuỗi
          if (typeof sub.done === "string") {
            // Ở đây ta ép kiểu "true"/"false" (hoặc viết hoa, viết thường)
            // thành giá trị boolean. 
            const doneString = sub.done.toLowerCase().trim();
            if (doneString === "true") {
              task.subTask[i].done = true;
              hasChanged = true;
            } else if (doneString === "false") {
              task.subTask[i].done = false;
              hasChanged = true;
            } 
            // Nếu không phải "true" hay "false", bạn có thể định nghĩa
            // hành vi riêng, ví dụ: mặc định = false, hoặc bỏ qua.
            else {
              task.subTask[i].done = false; 
              hasChanged = true;
            }
          }
        }
      }

      // Nếu subTask có thay đổi => update database
      if (hasChanged) {
        await PostTask.updateOne(
          { _id: task._id },
          { $set: { subTask: task.subTask } }
        );
        countChanged++;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Đã chuyển kiểu dữ liệu done (string) -> boolean",
      total: tasks.length,
      changed: countChanged,
    });
  } catch (error) {
    console.error("fixSubtaskDone error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
