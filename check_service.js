require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function checkService() {
    console.log("--- SERVICE AVAILABILITY CHECK ---");
    const models = ['gemini-flash-latest', 'gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-1.5-pro'];

    for (const m of models) {
        try {
            console.log(`Checking ${m}...`);
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("ping");
            console.log(`✅ ${m}: SUCCESS - ${result.response.text().trim()}`);
        } catch (e) {
            console.log(`❌ ${m}: FAILED - ${e.message.split('\n')[0]}`);
        }
    }
}

checkService();
