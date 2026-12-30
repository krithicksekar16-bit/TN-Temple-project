import { json } from "@sveltejs/kit";
import { recognizeTempleFromImage } from "$lib/gemini";

export async function POST({ request }) {
	try {
		const formData = await request.formData();
		const file = formData.get("image");
		if (!file) {
			return json({ error: "No image file uploaded" }, { status: 400 });
		}

		// Read file contents as a Node Buffer
		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
		const mimeType = file.type;

		// Perform image analysis using Gemini
		const analysisResult = await recognizeTempleFromImage(buffer, mimeType);
		return json(analysisResult);
	} catch (error) {
		console.error("Server API recognize endpoint error:", error);
		return json({ error: "Server error: " + error.message }, { status: 500 });
	}
}
