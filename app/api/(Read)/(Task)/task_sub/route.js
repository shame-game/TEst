import connectDB from '@/data/connectDB'
import PostProject from '@/data/models/postProject'
import PostTask from '@/data/models/postTask'
import PostUser from '@/data/models/postUser'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'
import mongoose from 'mongoose'          // <-- thêm import này
import PostTaskcategories from '@/data/models/postTaskcategories'

export async function POST(request) {
    try {
        const { user, body } = await authenticate(request)
        const { task } = body                           // task là string _id từ client
        let data
        let mes = 'Lấy dữ liệu thành công'
        let status = 200

        // 1. Chuyển sang ObjectId & kiểm tra hợp lệ
        const { ObjectId } = mongoose.Types
        if (!ObjectId.isValid(task)) {
            return NextResponse.json(
                { air: 1, mes: 'Mã công việc không hợp lệ', data: [] },
                { status: 400 }
            )
        }
        const taskId = new ObjectId(task)


        await connectDB()

        // 2. Truy vấn task cha chứa sub-task có _id = taskId
        const parentTask = await PostTask.findOne({ 'subTask._id': taskId })
        console.log(parentTask, 3);

        if (!parentTask) {
            data = []
            mes = 'Công việc không tồn tại hoặc đã bị xóa'
            status = 201
        } else {
            const sub = parentTask.subTask.id(taskId)
            const project = await PostProject.findOne({ _id: parentTask.project })
            const doer = await PostUser.findOne({ _id: sub.doer })
            const task_t = await PostTaskcategories.findOne({ _id: sub.taskCategory })

            data = sub.toObject()
            data.project = { _id: project._id, name: project.name }
            data.doer = { _id: doer._id, name: doer.Name }
            data.taskCategory = { _id: task_t._id, name: task_t.name }
        }


        return NextResponse.json({ air: status === 200 ? 2 : 1, mes, data }, { status })
    } catch (error) {
        return NextResponse.json(
            { air: 0, mes: error.message, data: null },
            { status: error.message === 'Authentication failed' ? 401 : 500 }
        )
    }
}
