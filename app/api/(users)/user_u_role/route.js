import connectDB from '@/data/connectDB'
import PostUser from '@/data/models/postUser'
import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'

export async function PUT(request) {
    try {
        const { user, body } = await authenticate(request)
        await connectDB();
        const { id, role } = body

        if (!id || !role) {
            return NextResponse.json(
                { air: 1, mes: 'Thiếu dữ liệu', data: null },
                { status: 400 }
            )
        }
        if (user.role !== 3) {
            return NextResponse.json(
                { air: 1, mes: 'Bạn không có quyền cập nhật dữ liệu người dùng', data: null },
                { status: 403 }
            )
        }

        const user_u = await PostUser.findOneAndUpdate({ Email: id }, { Role: role }, { new: true });

        if (!user_u) {
            return NextResponse.json(
                { air: 1, mes: 'Người dùng không tồn tại', data: null },
                { status: 404 }
            )
        }

        return NextResponse.json(
            { air: 2, mes: 'Cập nhật dữ liệu thành công', data: user_u },
            { status: 200 }
        );

    } catch (error) {
        return NextResponse.json(
            { air: 0, mes: error.message, data: null },
            { status: error.message === 'Authentication failed' ? 401 : 500 }
        )
    }
}