import { NextResponse } from 'next/server';
import Project from '@/data/models/postProject';
import * as cal from '@/utils/calendar';
import createFolder from '@/utils/createFolder'
import { authenticate } from '@/utils/authenticate';

export async function POST(request) {
    try {
        const { user, body } = await authenticate(request)

        if (user.role !== 'Quản lý') {
            return NextResponse.json(
                { air: 0, mes: 'Bạn không có quyền tạo dự án', data: null },
                { status: 403 }
            )
        }
        const { name } = body;

        const project = await Project.findOne({ name });

        if (project) {
            return NextResponse.json(
                { air: 0, mes: "Tên dự án không được trùng lặp", data: null },
                { status: 400 }
            );
        }

        const calendarId = await cal.createCalendar(name);
        const folderId = await createFolder(name, '1uUn9Sj9AyHh5BC5oAdx10vn9ZZnZx4fS');

        const newProject = await Project.create({
            ...body,
            calendarId,
            linkDrive: folderId.folderId
        });

        return NextResponse.json(
            { status: "success", data: newProject },
            { status: 201 }
        );

    } catch (error) {
        console.error("Error creating project:", error);
        return NextResponse.json(
            { message: "Internal Server Error", status: "error" },
            { status: 500 }
        );
    }
}
