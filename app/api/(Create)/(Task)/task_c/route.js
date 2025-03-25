import PostTasks from '@/data/models/postTask'
import PostProject from '@/data/models/postProject'
import connectDB from '@/data/connectDB'
import { NextResponse } from 'next/server'
import createFolder from '@/utils/createFolder'
import mongoose from 'mongoose'
import { authenticate } from '@/utils/authenticate'

export async function POST(request) {
    try {
        const { user, body } = await authenticate(request)
        const {
            checker,
            detail,
            checkerDone,
            doer,
            endDate,
            name,
            notes,
            project,
            startDate,
            taskCategory,
        } = body

        if (!checker || !detail || !checkerDone || !doer || !endDate || !name || !project || !startDate) {
            return NextResponse.json(
                { x: 0, m: 'Thiếu trường bắt buộc.' },
                { status: 400 }
            )
        }

        // Kết nối DB
        await connectDB()

        // Chuyển project (string) thành ObjectId
        const projectId = new mongoose.Types.ObjectId(project)

        // Tìm dự án theo _id
        const projectDoc = await PostProject.findById(projectId)

        // Nếu không tìm thấy hoặc không có linkDrive
        if (!projectDoc || !projectDoc.linkDrive) {
            return NextResponse.json(
                { x: 1, m: 'Không tìm thấy thư mục gốc của dự án.' },
                { status: 404 }
            )
        }
        let g = await createFolder(name, projectDoc.linkDrive)
        console.log(g.folderId, 'hi');

        // Tạo dữ liệu PostTasks mới
        const newTask = await PostTasks.create({
            checker,
            detail,
            checkerDone,
            doer,
            endDate,
            name,
            notes,
            project: projectId,
            startDate,
            taskCategory,
            linkDrive: g.folderId
        })



        // Trả về kết quả
        return NextResponse.json(
            { x: 2, m: 'Tạo công việc hoàn thành', data: newTask },
            { status: 201 }
        )
    } catch (error) {
        return NextResponse.json(
            { x: 0, m: error.message, data: null },
            {
                status: error.message === 'Authentication failed' ? 401 : 500,
            }
        )
    }
}
