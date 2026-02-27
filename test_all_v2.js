require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // We can't directly list models easily with this client without a specific method, 
        // but we can try the one that the error message suggested if we had a lower level client.
        // Instead, let's try the common ones one by one with a very fast check.

        const models = [
            'gemini-pro',
            'gemini-1.5-flash',
            'gemini-1.5-flash-latest',
            'gemini-1.5-pro',
            'gemini-1.5-pro-latest',
            'gemini-1.0-pro'
        ];

        console.log("--- MODEL AVAILABILITY REPORT ---");
        for (const m of models) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent("ping");
                console.log(`✅ ${m}: AVAILABLE`);
            } catch (e) {
                console.log(`❌ ${m}: UNAVAILABLE (${e.message.split('\n')[0].substring(0, 50)}...)`);
            }
        }
    } catch (e) {
        console.error("Critical error:", e);
    }
}

listModels();
