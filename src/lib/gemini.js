import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "$env/dynamic/private";

export const getGeminiClient = () => {
	const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
	if (!apiKey) {
		return null;
	}
	return new GoogleGenerativeAI(apiKey);
};

/**
 * Recognizes a temple from an image buffer and returns parsed JSON metadata.
 * @param {Buffer} imageBuffer
 * @param {string} mimeType
 */
export async function recognizeTempleFromImage(imageBuffer, mimeType) {
	const client = getGeminiClient();
	if (!client) {
		console.warn("Gemini client not initialized. Returning mock response for local testing.");
		return getMockTempleResponse();
	}

	try {
		const model = client.getGenerativeModel({ model: "gemini-3.5-flash" });
		
		const imagePart = {
			inlineData: {
				data: imageBuffer.toString("base64"),
				mimeType
			}
		};

		const prompt = `
			You are an expert on Tamil Nadu temple tourism and heritage.
			Analyze this temple image. Identify the temple and output a raw JSON object (WITHOUT backticks or formatting blocks) containing:
			{
				"recognized": true,
				"confidenceScore": 0.95,
				"name": "Name of the Temple",
				"district": "District Name",
				"city": "City or Village",
				"latitude": 10.1234,
				"longitude": 78.5678,
				"history": "Detailed history of the temple including who built it and construction era.",
				"architecture": "Architecture style summary (Dravidian, Nayak, Chola, etc.)",
				"mainDeity": "Name of the main god",
				"openingTime": "Opening hours (e.g. 6:00 AM)",
				"closingTime": "Closing hours (e.g. 9:00 PM)",
				"entryFee": "Free / Special Darshan fee",
				"bestTimeToVisit": "Best month or festival time",
				"specialFestivals": ["Festival 1", "Festival 2"],
				"famousFoods": ["Food 1", "Food 2"],
				"traditionalToys": ["Toy 1", "Toy 2"],
				"travelGuide": "Brief guide on how to reach."
			}
			If the image is not a recognizable temple from Tamil Nadu, return exactly:
			{
				"recognized": false
			}
		`;

		const result = await model.generateContent([prompt, imagePart]);
		const responseText = result.response.text().trim();
		
		// Strip markdown formatting if Gemini included it
		const cleanJson = responseText.replace(/^```json/, "").replace(/```$/, "").trim();
		return JSON.parse(cleanJson);
	} catch (error) {
		console.error("Gemini recognition error:", error);
		return { recognized: false, error: error.message };
	}
}

function getMockTempleResponse() {
	// A simulated AI response for local testing if the key is not set
	return {
		recognized: true,
		confidenceScore: 0.88,
		name: "Brihadisvara Temple (Mock Demonstration)",
		district: "Thanjavur",
		city: "Thanjavur",
		latitude: 10.7828,
		longitude: 79.1318,
		history: "Built by Rajaraja Chola I between 1003 and 1010 AD, this majestic temple is part of the Great Living Chola Temples UNESCO World Heritage site.",
		architecture: "Dravidian Architecture, featuring a massive 216-foot vimana and carved single-stone monoliths.",
		mainDeity: "Lord Shiva (Peruvudaiyar)",
		openingTime: "6:00 AM",
		closingTime: "8:30 PM",
		entryFee: "Free (Special entry: ₹50)",
		bestTimeToVisit: "October to March, or during Maha Shivaratri festival",
		specialFestivals: ["Maha Shivaratri", "Rajaraja Chola Satabhisha Birth Anniversary"],
		famousFoods: ["Thanjavur Ashoka Halwa", "Tirunelveli Halwa", "Traditional Sambar Rice"],
		traditionalToys: ["Thanjavur Dancing Doll (Thalaiyatti Bommai)", "Marapachi Dolls"],
		travelGuide: "Located in Thanjavur city centre. Easily accessible by road from Trichy (55 km) and Chennai (320 km). Nearest railway station is Thanjavur Junction."
	};
}
