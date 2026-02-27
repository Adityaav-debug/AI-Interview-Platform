require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function benchmark() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const models = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-2.0-flash-exp',
        'gemini-flash-latest'
    ];

    console.log("--- SPEED BENCHMARK ---");
    for (const m of models) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const start = Date.now();
            await model.generateContent("Say hello");
            const duration = (Date.now() - start) / 1000;
            console.log(`✅ ${m}: ${duration.toFixed(2)}s`);
        } catch (e) {
            console.log(`❌ ${m}: FAILED (${e.message.split('\n')[0].substring(0, 40)})`);
        }
    }
}

benchmark();
