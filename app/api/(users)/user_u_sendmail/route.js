import connectDB from '@/data/connectDB';
import PostUser from '@/data/models/postUser';
import { authenticate } from '@/utils/authenticate';
import { NextResponse } from 'next/server';

export async function PUT(request) {
    try {
        const { user, body } = await authenticate(request);
        await connectDB();

        const { _id } = body;

        if (!_id) {
            return NextResponse.json(
                { x: 1, m: 'Thiếu _id người dùng', data: null },
                { status: 400 }
            );
        }

        if (user.role !== 3) {
            return NextResponse.json(
                { x: 1, m: 'Bạn không có quyền cập nhật dữ liệu người dùng', data: null },
                { status: 403 }
            );
        }

        const existingUser = await PostUser.findById(_id);

        if (!existingUser) {
            return NextResponse.json(
                { x: 1, m: 'Người dùng không tồn tại', data: null },
                { status: 404 }
            );
        }

        // Đảo ngược giá trị sendEmail
        existingUser.sendEmail = !existingUser.sendEmail;
        await existingUser.save();

        return NextResponse.json(
            { x: 2, m: 'Cập nhật trạng thái sendEmail thành công', data: existingUser },
            { status: 200 }
        );

    } catch (error) {
        return NextResponse.json(
            { x: 0, m: error.message, data: null },
            { status: error.message === 'Authentication failed' ? 401 : 500 }
        );
    }
}
