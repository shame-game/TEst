import { GoogleGenerativeAI } from "@google/generative-ai";
import PostTasks from "@/data/models/postTask";
import PostProject from "@/data/models/postProject";
import PostUser from "@/data/models/postUser";
import connectDB from "@/data/connectDB";

export async function POST(req) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error("API key is missing");

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const { userPrompt, history } = await req.json();
        if (!userPrompt) throw new Error("Invalid input: prompt is required");

        await connectDB();

        // Lấy dữ liệu từ MongoDB
        const tasks = await PostTasks.find()
        const projects = await PostProject.find()
        const users = await PostUser.find()

        const contextTasks = tasks.map((doc, i) => `(${i + 1}) ${JSON.stringify(doc)}`).join("\n\n");
        const contextProjects = projects.map((doc, i) => `(${i + 1}) ${JSON.stringify(doc)}`).join("\n\n");
        const contextUsers = users.map((doc, i) => `(${i + 1}) ${JSON.stringify(doc)}`).join("\n\n");
        console.log(contextTasks);

        const historyText = (history || [])
            .map(msg => `${msg.fromUser ? "Người dùng" : "Trợ lý"}: ${msg.text}`)
            .join("\n");

        const finalPrompt = `
Bạn là một trợ lý AI thông minh. Dưới đây là lịch sử cuộc hội thoại trước đó, dữ liệu nội bộ và câu hỏi mới nhất của người dùng.

định nghĩa công việc như sau: 
- project: tên dự án
- name: tên công việc
- doer: người thực hiện công việc
- doerDone: trạng thái hoàn thành (true: đã hoàn thành, false: chưa hoàn thành)
- checkerDone: trạng thái duyệt (true hoặc phần tử cuối cùng có status = true : đã duyệt, ngược lại thì chưa duyệt)

### Lịch sử hội thoại:
${historyText || "Không có."}

### Dữ liệu công việc:
${contextTasks}

### Dữ liệu dự án:
${contextProjects}

### Dữ liệu người dùng:
${contextUsers}

### Câu hỏi mới:
${userPrompt}

Hãy trả lời một cách chính xác, tự nhiên. Sử dụng name thay vì định đanh bằng _id của dữ liệu, hãy kiểm tra thật kĩ dữ liệu trước khi thực hiện trả lời.
`;

        const result = await model.generateContent(finalPrompt);
        const response = result.response;
        const output = response.text();

        return new Response(JSON.stringify({ output }), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Authorization",
            },
        });
    } catch (error) {
        console.error("Error:", error.message);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Authorization",
            },
        });
    }
}

export async function OPTIONS() {
    return new Response(null, {
        status: 204,
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
    });
}
