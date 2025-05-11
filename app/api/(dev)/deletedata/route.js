import connectDB from "@/data/connectDB";
import PostTasks from "@/data/models/postTaskmore";   

export async function DELETE() {
    try {
        await connectDB();

        // Xoá TẤT CẢ documents
        const { deletedCount } = await PostTasks.deleteMany({});

        return Response.json(
            { ok: true, deletedCount },
            { status: 200 }
        );
    } catch (err) {
        console.error("Purge error:", err);
        return Response.json(
            { ok: false, message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
