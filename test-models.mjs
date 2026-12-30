// Quick script to list all available models for your API key
import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
console.log("API Key (first 10 chars):", API_KEY?.substring(0, 10) + "...");
console.log("API Key length:", API_KEY?.length);
console.log("");

try {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
    );
    
    if (!response.ok) {
        const errorText = await response.text();
        console.error("ERROR listing models:", response.status, response.statusText);
        console.error("Details:", errorText);
        
        // Also try v1 endpoint
        console.log("\nTrying v1 endpoint...");
        const response2 = await fetch(
            `https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`
        );
        if (!response2.ok) {
            const errorText2 = await response2.text();
            console.error("ERROR v1:", response2.status, response2.statusText);
            console.error("Details:", errorText2);
        } else {
            const data2 = await response2.json();
            console.log("Available models (v1):");
            for (const model of data2.models || []) {
                if (model.supportedGenerationMethods?.includes('generateContent')) {
                    console.log(`  - ${model.name} (${model.displayName})`);
                }
            }
        }
    } else {
        const data = await response.json();
        console.log("Available models that support generateContent:");
        for (const model of data.models || []) {
            if (model.supportedGenerationMethods?.includes('generateContent')) {
                console.log(`  - ${model.name} (${model.displayName})`);
            }
        }
    }
} catch (err) {
    console.error("Network error:", err.message);
}
