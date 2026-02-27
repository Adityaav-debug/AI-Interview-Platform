require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    console.log("Testing gemini-flash-latest with system prompt in HISTORY...");
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
        const chat = model.startChat({
            history: [
                { role: 'user', parts: [{ text: "System: You are a helpful assistant." }] },
                { role: 'model', parts: [{ text: "Understood. How can I help you?" }] }
            ]
        });
        const start = Date.now();
        const result = await chat.sendMessage("hi");
        console.log(`SUCCESS: ${(Date.now() - start) / 1000}s`);
    } catch (e) {
        console.log("FAILED:", e.message);
    }
}
test();
