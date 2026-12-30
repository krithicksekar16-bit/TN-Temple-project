import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

async function testModel(modelName) {
    try {
        console.log(`Testing model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Say hello");
        console.log(`SUCCESS with ${modelName}:`, result.response.text());
        return true;
    } catch (e) {
        console.log(`FAILED with ${modelName}:`, e.message);
        return false;
    }
}

async function runTests() {
    const modelsToTest = [
        'gemini-1.5-flash',
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-flash-latest',
        'gemini-pro-latest',
        'gemini-1.5-pro'
    ];

    for (const m of modelsToTest) {
        await testModel(m);
    }
}

runTests();
