require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function list() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const modelsToTest = [
        'gemini-2.5-flash'
    ];

    console.log("Checking model availability...");
    for (const modelName of modelsToTest) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Ready");
            console.log(`✅ ${modelName}: SUCCESS - ${result.response.text().trim()}`);
        } catch (err) {
            console.log(`❌ ${modelName}: FAILED - ${err.message}`);
        }
    }
}

list();
