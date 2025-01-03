import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const { body: prompt } = await req.json();
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const output = await response.text();

        return new Response(JSON.stringify({ output }), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: 'Error occurred while calling the API' }), {
            status: 500,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }
}
