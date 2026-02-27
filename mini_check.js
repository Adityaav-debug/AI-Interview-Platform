require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    const list = ['gemini-flash-latest', 'gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-pro'];
    for (const m of list) {
        try {
            await genAI.getGenerativeModel({ model: m }).generateContent("hi");
            console.log(`OK:${m}`);
        } catch (e) {
            console.log(`FAIL:${m}:${e.message.substring(0, 20)}`);
        }
    }
}
test();
