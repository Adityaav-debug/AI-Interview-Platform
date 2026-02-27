require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function list() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        // There isn't a direct listModels in the new SDK easily accessible like this
        // But we can try to see what works
        console.log("Listing models is not directly available in this version of the SDK with simple call, testing names...");
        const models = ['gemini-1.5-flash', 'gemini-2.0-flash-exp', 'gemini-2.0-flash', 'gemini-1.5-pro'];
        for (const m of models) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                await model.generateContent("test");
                console.log(`Model ${m} works!`);
            } catch (e) {
                console.log(`Model ${m} failed: ${e.message}`);
            }
        }
    } catch (err) {
        console.error(err);
    }
}
list();
