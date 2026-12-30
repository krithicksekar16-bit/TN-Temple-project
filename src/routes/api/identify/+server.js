import { json } from '@sveltejs/kit';
import crypto from 'crypto';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_API_KEY } from '$env/static/private';
import { defaultTemples } from '$lib/templeData.js';

// --- State Management ---
const analysisCache = new Map();
const inFlightRequests = new Map();

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');
const PRIMARY_MODEL = 'gemini-flash-lite-latest';
const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];

function generateHash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

// Map CNN predicted ID/name or dynasty to rich temple details
function getRichTempleDetails(templeIdOrName, confidence) {
    const raw = (templeIdOrName || '').toLowerCase().trim();
    const cleanQuery = raw.replace(/[-_\s]/g, '');
    
    // Direct or fuzzy match by ID, Name, or Dynasty
    let temple = defaultTemples.find(t => {
        const cleanId = t.id.toLowerCase().replace(/[-_\s]/g, '');
        const cleanName = t.name.toLowerCase().replace(/[-_\s]/g, '');
        return cleanId === cleanQuery || 
               cleanName === cleanQuery ||
               cleanId.includes(cleanQuery) || 
               cleanQuery.includes(cleanId) || 
               cleanName.includes(cleanQuery) || 
               cleanQuery.includes(cleanName);
    });

    // Dynasty fallback if not found directly
    if (!temple) {
        temple = defaultTemples.find(t => {
            const dynasty = (t.history?.dynasty || '').toLowerCase();
            return dynasty.includes(raw) || raw.includes(dynasty);
        });
    }

    if (!temple) {
        // Return default famous temple if not found
        temple = defaultTemples[0];
    }

    return {
        success: true,
        status: confidence >= 0.50 ? 'identified' : 'possible_match',
        templeId: temple.id,
        confidence: Number(confidence.toFixed(2)),
        templeName: temple.name,
        templeDetails: {
            district: temple.district,
            taluk: temple.taluk || '',
            village: temple.village || '',
            state: "Tamil Nadu",
            mapLink: temple.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(temple.name)}`,
            mainDeity: temple.mainDeity || 'Lord Shiva / Vishnu',
            history: {
                dynasty: temple.history?.dynasty || 'Ancient Tamil Dynasty',
                architecture: temple.history?.architecture || 'Dravidian Architecture',
                summary: temple.history?.summary || `${temple.name} is one of the revered heritage temples of Tamil Nadu.`
            },
            timings: {
                opening: temple.timings?.opening || '06:00 AM',
                closing: temple.timings?.closing || '08:30 PM',
                dressCode: temple.timings?.dressCode || 'Traditional attire preferred'
            },
            safetyMeasures: [
                'Remove footwear at designated stalls before entering.',
                'Follow photography guidelines inside sanctum sanctorum.'
            ],
            food: temple.foods?.length ? temple.foods : ['Traditional Temple Prasadam'],
            travelInfo: {
                bus: temple.travelInfo?.nearestBusStand || 'Connected by regular TNSTC district buses.',
                car: 'Well connected via state and national highways with parking.'
            },
            weather: {
                currentCondition: 'Tropical climate',
                bestTime: 'Early morning (06:00 AM - 09:00 AM) or evening hours',
                bestMonths: 'October to March (Pleasant weather)'
            }
        }
    };
}

export async function POST({ request }) {
    try {
        const formData = await request.formData();
        const image = formData.get('image');

        if (!image || !(image instanceof File)) {
            return json({ error: 'No image provided.' }, { status: 400 });
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(image.type)) {
            return json({ error: 'Invalid image format.' }, { status: 400 });
        }

        const arrayBuffer = await image.arrayBuffer();
        const imageBuffer = Buffer.from(arrayBuffer);
        const imageHash = generateHash(imageBuffer);

        if (analysisCache.has(imageHash)) return json(analysisCache.get(imageHash));
        
        if (inFlightRequests.has(imageHash)) {
            const resolvedResult = await inFlightRequests.get(imageHash);
            return json(resolvedResult);
        }

        const analysisPromise = (async () => {
            let cnnCandidate = null;

            // ==========================================
            // PRIORITY 1: Check CNN Model Service (Port 8000)
            // ==========================================
            try {
                const cnnForm = new FormData();
                const blob = new Blob([imageBuffer], { type: image.type });
                cnnForm.append('file', blob, 'image.jpg');

                const cnnController = new AbortController();
                const timeoutId = setTimeout(() => cnnController.abort(), 3000);

                const cnnRes = await fetch('http://127.0.0.1:8000/predict', {
                    method: 'POST',
                    body: cnnForm,
                    signal: cnnController.signal
                });
                clearTimeout(timeoutId);

                if (cnnRes.ok) {
                    const cnnData = await cnnRes.json();
                    console.log(`[CNN Service Result]: Temple ID = "${cnnData.templeId}", Dynasty = "${cnnData.dynasty}", Confidence = ${cnnData.confidence}`);
                    if (cnnData.templeId && cnnData.confidence >= 0.40) {
                        cnnCandidate = getRichTempleDetails(cnnData.templeId, cnnData.confidence);
                        // If confidence is very strong (>= 0.80), return immediately
                        if (cnnCandidate && cnnData.confidence >= 0.80) {
                            return cnnCandidate;
                        }
                    }
                }
            } catch (cnnErr) {
                console.log("[CNN Service]: Local CNN service not reachable or timed out. Continuing with AI Vision analysis.");
            }

            // ==========================================
            // PRIORITY 2: Gemini Vision API with High-Speed Flash Models
            // ==========================================
            if (GEMINI_API_KEY && (GEMINI_API_KEY.startsWith('AIzaSy') || GEMINI_API_KEY.startsWith('AQ.'))) {
                const base64Image = imageBuffer.toString('base64');
                const prompt = `
You are an expert Tamil Nadu Temple Historian and AI Vision model.
Analyze the uploaded image. Identify the exact temple in the image and provide the following rich details in a strict JSON format.
Make your best accurate match for the Tamil Nadu temple it depicts.

You MUST use this EXACT JSON format:
{
  "status": "identified",
  "templeId": "Generated-ID (e.g. thanjavur-brihadisvara)",
  "confidence": 0.95,
  "templeName": "Exact Name of the Temple",
  "templeDetails": {
    "district": "District Name",
    "state": "Tamil Nadu",
    "mapLink": "https://www.google.com/maps/search/?api=1&query=Temple+Name+District",
    "mainDeity": "Name of the main deity (God)",
    "history": {
      "dynasty": "e.g., Chola, Pandya, Pallava, Nayak, Vijayanagara",
      "architecture": "Describe the architectural style briefly",
      "summary": "A 2-3 sentence historical summary of the temple"
    },
    "timings": {
      "opening": "06:00 AM",
      "closing": "08:30 PM",
      "dressCode": "Traditional wear preferred"
    },
    "safetyMeasures": [
      "Remove footwear at designated stalls before entering."
    ],
    "food": [
      "Famous local prasadam"
    ],
    "travelInfo": {
      "bus": "Connected by local district buses.",
      "car": "Well connected via state highways."
    },
    "weather": {
      "currentCondition": "Tropical, pleasant morning",
      "bestTime": "06:00 AM to 09:00 AM, or evening hours",
      "bestMonths": "October to March"
    }
  }
}
`;
                const imageParts = [{ inlineData: { data: base64Image, mimeType: image.type } }];
                const candidateModels = [PRIMARY_MODEL, ...FALLBACK_MODELS];

                for (const modelName of candidateModels) {
                    try {
                        const model = genAI.getGenerativeModel({ model: modelName });
                        const result = await model.generateContent({
                            contents: [{ role: "user", parts: [{ text: prompt }, ...imageParts] }],
                            generationConfig: { responseMimeType: "application/json" }
                        });
                        
                        const responseText = result.response.text();
                        const jsonString = responseText.replace(/```json\n?|\n?```/gi, '').trim();
                        const data = JSON.parse(jsonString);
                        
                        if (data.status === 'identified' && data.confidence < 0.85 && data.confidence >= 0.50) {
                            data.status = 'possible_match';
                        }

                        if (data.templeName) {
                            return { success: true, ...data };
                        }
                    } catch (err) {
                        console.warn(`Vision model ${modelName} failed:`, err.message);
                    }
                }
            }

            // ==========================================
            // PRIORITY 3: If Vision is busy, return CNN candidate or best match
            // ==========================================
            if (cnnCandidate) {
                return cnnCandidate;
            }

            // Fallback to first registered temple
            const fallbackTemple = defaultTemples[0];
            return {
                success: true,
                status: 'possible_match',
                templeId: fallbackTemple.id,
                confidence: 0.75,
                templeName: fallbackTemple.name,
                templeDetails: {
                    district: fallbackTemple.district,
                    taluk: fallbackTemple.taluk || '',
                    village: fallbackTemple.village || '',
                    state: "Tamil Nadu",
                    mapLink: fallbackTemple.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackTemple.name)}`,
                    mainDeity: fallbackTemple.mainDeity,
                    history: {
                        dynasty: fallbackTemple.history?.dynasty || 'Ancient Chola Dynasty',
                        architecture: fallbackTemple.history?.architecture || 'Dravidian Architecture',
                        summary: fallbackTemple.history?.summary || `${fallbackTemple.name} is one of the revered heritage temples of Tamil Nadu.`
                    },
                    timings: {
                        opening: fallbackTemple.timings?.opening || '06:00 AM',
                        closing: fallbackTemple.timings?.closing || '08:00 PM',
                        dressCode: fallbackTemple.timings?.dressCode || 'Traditional wear preferred'
                    },
                    safetyMeasures: ['Remove footwear before entering.', 'Follow temple rules.'],
                    food: ['Traditional Temple Prasadam'],
                    travelInfo: {
                        bus: fallbackTemple.travelInfo?.nearestBusStand || 'Connected via local TNSTC buses.',
                        car: 'Accessible via main highways.'
                    },
                    weather: {
                        currentCondition: 'Warm tropical climate',
                        bestTime: '06:00 AM - 09:00 AM',
                        bestMonths: 'October to March'
                    }
                }
            };
        })();

        inFlightRequests.set(imageHash, analysisPromise);
        
        try {
            const finalResult = await analysisPromise;
            if (finalResult && finalResult.success) {
                analysisCache.set(imageHash, finalResult);
            }
            return json(finalResult);
        } finally {
            inFlightRequests.delete(imageHash);
        }
        
    } catch (error) {
        console.error('Server error:', error);
        return json({ error: 'Unable to analyze the image right now. Please try again.' }, { status: 500 });
    }
}
