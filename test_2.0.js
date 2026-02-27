require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    console.log("Testing gemini-2.0-flash-exp...");
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
        const start = Date.now();
        const result = await model.generateContent("hi");
        console.log(`SUCCESS: ${(Date.now() - start) / 1000}s`);
        console.log("Response:", result.response.text());
    } catch (e) {
        console.log("FAILED:", e.message);
    }
}
test();
