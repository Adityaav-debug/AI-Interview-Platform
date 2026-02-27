require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    console.log("Testing gemini-1.5-flash with full error log...");
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent("hi");
        console.log("SUCCESS:", result.response.text());
    } catch (e) {
        console.log("FAILED CODE:", e.code || 'no code');
        console.log("FAILED MESSAGE:", e.message);
        if (e.response) console.log("RESPONSE:", e.response);
    }
}
test();
