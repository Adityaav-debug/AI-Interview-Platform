require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function list() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const modelsToTest = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-latest',
        'gemini-1.5-pro',
        'gemini-pro',
        'gemini-1.0-pro',
        'gemini-2.0-flash-exp'
    ];

    console.log("Checking model availability...");
    for (const modelName of modelsToTest) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Say 'ready'");
            console.log(`✅ ${modelName}: SUCCESS - ${result.response.text().trim()}`);
        } catch (err) {
            console.log(`❌ ${modelName}: FAILED - ${err.message}`);
        }
    }
}

list();
