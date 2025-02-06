import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error('API key is missing');
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const { body: prompt } = await req.json();
        if (!prompt) {
            throw new Error('Invalid input: prompt is required');
        }

        const result = await model.generateContent(prompt);
        const response = result.response;
        const output = response.text();

        return new Response(JSON.stringify({ output }), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*', // Allow all origins
                'Access-Control-Allow-Methods': 'POST, OPTIONS', // Specify allowed methods
                'Access-Control-Allow-Headers': 'Content-Type, Authorization', // Specify allowed headers
            },
        });
    } catch (error) {
        console.error('Error:', error.message);
        return new Response(JSON.stringify({ error: error.message || 'Error occurred while calling the API' }), {
            status: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*', // Allow all origins
                'Access-Control-Allow-Methods': 'POST, OPTIONS', // Specify allowed methods
                'Access-Control-Allow-Headers': 'Content-Type, Authorization', // Specify allowed headers
            },
        });
    }
}

// Handle OPTIONS preflight requests
export async function OPTIONS(req) {
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*', // Allow all origins
            'Access-Control-Allow-Methods': 'POST, OPTIONS', // Specify allowed methods
            'Access-Control-Allow-Headers': 'Content-Type, Authorization', // Specify allowed headers
        },
    });
}
