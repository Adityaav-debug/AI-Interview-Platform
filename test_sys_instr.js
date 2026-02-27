require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    console.log("Testing gemini-flash-latest WITH system instruction...");
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-flash-latest',
            systemInstruction: "You are a helpful assistant."
        });
        const start = Date.now();
        const result = await model.generateContent("hi");
        console.log(`SUCCESS: ${(Date.now() - start) / 1000}s`);
    } catch (e) {
        console.log("FAILED:", e.message);
    }
}
test();
