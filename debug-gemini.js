require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('No API key found in .env');
            return;
        }
        console.log('Using API Key starts with:', apiKey.substring(0, 10));
        const genAI = new GoogleGenerativeAI(apiKey);

        // The listModels method might not exist in this version or might have changed
        // In newer versions it's often accessed differently or might be part of an admin client
        // Let's try to just generate a simple response with gemini-2.5-flash to see if that works
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent("Hello");
        console.log('Gemini 1.5 Flash Test Success:', result.response.text());
    } catch (err) {
        console.error('Error during test:', err.message);
        if (err.response) {
            console.error('Response data:', err.response.data);
        }
    }
}

listModels();
