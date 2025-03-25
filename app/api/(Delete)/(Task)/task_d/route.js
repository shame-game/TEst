import { authenticate } from '@/utils/authenticate'
import { NextResponse } from 'next/server'
import connectDB from "@/data/connectDB"
import PostTask from '@/data/models/postTask'

export async function POST(request) {
    try {
        const { user, body } = await authenticate(request)
        const { id } = body
        console.log(id);
        
        await connectDB()
        const deletedTask = await PostTask.findByIdAndDelete(id)
        if (!deletedTask) {
            return NextResponse.json(
                { air: 1, mes: 'Không tìm thấy dữ liệu', data: null },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { air: 2, mes: 'Xóa thành công', data: deletedTask },
            { status: 200 }
        )
    } catch (error) {
        return NextResponse.json(
            { air: 0, mes: error.message, data: null },
            { status: error.message === 'Authentication failed' ? 401 : 500 }
        )
    }
}
