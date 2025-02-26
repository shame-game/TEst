import connectDB from '@/data/connectDB';
import PostTask from "@/data/models/postTask";
import PostUser from '@/data/models/postUser';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        let message = 'Lấy dữ liệu thành công';
        let status = 200;
        await connectDB();

        // Lấy danh sách tất cả tasks
        let data = await PostTask.find({});
        
        // Lấy danh sách tất cả user ID từ PostUser
        let users = await PostUser.find({}, { _id: 1 });
        let userIDs = users.map(user => user._id.toString()); // Chuyển về mảng các ID dạng string

        // Lọc dữ liệu: Loại bỏ các task có doer trùng với userIDs và các task có subTask mà doer trùng userIDs
        let filteredData = data.filter(task => {
            // Kiểm tra nếu doer của task KHÔNG thuộc userIDs
            const isDoerValid = !userIDs.includes(task.doer.toString());

            // Kiểm tra nếu tất cả các doer trong subTask cũng không thuộc userIDs
            const areSubTaskDoersValid = task.subTask.every(sub => !userIDs.includes(sub.doer.toString()));

            return isDoerValid && areSubTaskDoersValid;
        });

        return NextResponse.json(
            { air: status === 200 ? 2 : 1, mes: message, data: filteredData },
            { status }
        );
    } catch (error) {
        return NextResponse.json(
            { air: 0, mes: error.message, data: null },
            { status: error.message === 'Authentication failed' ? 401 : 500 }
        );
    }
}
