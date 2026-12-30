import { json } from '@sveltejs/kit';
import { getGeminiClient } from '$lib/gemini.js';
import { defaultTemples } from '$lib/templeData.js';

// Keep conversation context per session (in-memory, resets on server restart)
const sessionHistory = new Map();

/**
 * Searches the local database of 80 Tamil Nadu temples for relevant information
 */
function findRelevantTemples(query) {
	if (!query) return [];
	const q = query.toLowerCase();
	const matches = [];

	for (const t of defaultTemples) {
		let score = 0;
		const nameLower = t.name.toLowerCase();
		const districtLower = (t.district || '').toLowerCase();
		const deityLower = (t.mainDeity || '').toLowerCase();
		const dynastyLower = (t.history?.dynasty || '').toLowerCase();
		const summaryLower = (t.history?.summary || '').toLowerCase();

		// Priority scoring
		if (q.includes(nameLower) || nameLower.includes(q)) score += 10;
		const nameWords = nameLower.split(/\s+/).filter(w => w.length > 3);
		for (const w of nameWords) {
			if (q.includes(w)) score += 3;
		}

		if (districtLower && q.includes(districtLower)) score += 2;
		if (deityLower && q.includes(deityLower)) score += 2;
		if (dynastyLower && q.includes(dynastyLower)) score += 2;

		if (score > 0) {
			matches.push({ temple: t, score });
		}
	}

	matches.sort((a, b) => b.score - a.score);
	return matches.slice(0, 3).map(m => m.temple);
}

function formatTempleForContext(t) {
	let details = `TEMPLE: ${t.name}\n`;
	details += `- District/Location: ${t.district || ''}, ${t.village || t.taluk || ''} (Address: ${t.address || 'Tamil Nadu'})\n`;
	details += `- Main Deity: ${t.mainDeity || 'N/A'}\n`;
	if (t.history?.dynasty) details += `- Dynasty: ${t.history.dynasty}\n`;
	if (t.history?.founder) details += `- Built by: ${t.history.founder} (${t.history.constructionYear || ''})\n`;
	if (t.history?.summary) details += `- History: ${t.history.summary}\n`;
	if (t.history?.architecture) details += `- Architecture Details: ${t.history.architecture}\n`;
	if (t.timings) details += `- Timings: Opening ${t.timings.opening || ''} - Closing ${t.timings.closing || ''} | Entry: ${t.timings.entryFee || 'Free'}\n`;
	if (t.timings?.bestTimeToVisit) details += `- Best Time to Visit: ${t.timings.bestTimeToVisit}\n`;
	if (t.foods && t.foods.length > 0) {
		details += `- Local Delicacies: ${t.foods.map(f => f.name || f).join(', ')}\n`;
	}
	if (t.traditionalToys && t.traditionalToys.length > 0) {
		details += `- Handicrafts/Toys: ${t.traditionalToys.map(toy => toy.name || toy).join(', ')}\n`;
	}
	if (t.festivals && t.festivals.length > 0) {
		details += `- Famous Festivals: ${t.festivals.map(f => f.name || f).join(', ')}\n`;
	}
	if (t.travelInfo?.nearestRailway) details += `- Nearest Station: ${t.travelInfo.nearestRailway}\n`;
	return details;
}

const SYSTEM_PROMPT = `You are the master AI guide for the "Living Legacy of Tamil Nadu Temples & Identifier" platform.
When the user asks or searches for ANY temple, provide comprehensive, structured, and beautiful information.

Structure your answer cleanly using markdown:
- 🏛️ **Temple Name & Location** (District, town)
- 👑 **Dynasty & Historical Background** (Who built it, when, historical events)
- 🕉️ **Main Deity & Sacred Significance**
- 🎨 **Architectural Highlights** (Vimana, Gopuram, Mandapams, stone carvings, sculptures)
- ⏰ **Darshan Timings & Best Time to Visit**
- 🍛 **Nearby Famous Delicacies & Traditional Handicrafts**
- 🚆 **Travel & How to Reach**

Tone & Rules:
- Warm, respectful, engaging tone with cultural reverence.
- Always provide accurate details based on Tamil Nadu temple history.
- If relevant local archive data is provided in the prompt, prioritize using its exact verified details.`;

export async function POST({ request, cookies }) {
	try {
		const { message } = await request.json();

		if (!message || typeof message !== 'string' || message.trim().length === 0) {
			return json({ error: 'No message provided' }, { status: 400 });
		}

		const client = getGeminiClient();

		if (!client) {
			// Fallback response when Gemini API key is not set
			return json({
				reply: getFallbackResponse(message.toLowerCase())
			});
		}

		// Session key from cookie or create new
		let sessionId = cookies.get('chat_session');
		if (!sessionId) {
			sessionId = crypto.randomUUID();
			cookies.set('chat_session', sessionId, { path: '/', maxAge: 60 * 60 * 4 }); // 4h
		}

		// Build history for multi-turn conversation
		let history = sessionHistory.get(sessionId) || [];

		// Retrieve any matching verified archive records
		const matchedTemples = findRelevantTemples(message);
		let promptWithContext = message.trim();
		if (matchedTemples.length > 0) {
			promptWithContext += `\n\n[VERIFIED ARCHIVE DATA FOR REFERENCE]:\n` + 
				matchedTemples.map(formatTempleForContext).join('\n---\n') +
				`\nUse the above verified details to provide full, complete, and rich information.`;
		}

		let reply = null;
		const candidateModels = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.7-flash'];

		for (const modelName of candidateModels) {
			try {
				const model = client.getGenerativeModel({ model: modelName });
				const chat = model.startChat({
					history: [
						{
							role: 'user',
							parts: [{ text: SYSTEM_PROMPT }]
						},
						{
							role: 'model',
							parts: [{ text: '🙏 Understood! I am ready to be your Tamil Nadu Temple AI Guide. Whenever you ask or search for any temple, I will provide all comprehensive details: dynasty, architecture, history, timings, deities, foods, and travel!' }]
						},
						...history
					],
					generationConfig: {
						maxOutputTokens: 1024,
						temperature: 0.7
					}
				});

				const result = await chat.sendMessage(promptWithContext);
				reply = result.response.text().trim();
				break;
			} catch (mErr) {
				console.warn(`[Chat API] Model ${modelName} error:`, mErr.message);
			}
		}

		if (!reply) {
			reply = getFallbackResponse(message.toLowerCase());
		}

		// Save to history (keep last 10 exchanges = 20 messages)
		history.push(
			{ role: 'user', parts: [{ text: message.trim() }] },
			{ role: 'model', parts: [{ text: reply }] }
		);
		if (history.length > 20) history = history.slice(-20);
		sessionHistory.set(sessionId, history);

		return json({ reply });

	} catch (error) {
		console.error('[Chat API Error]:', error);
		return json({
			reply: getFallbackResponse(typeof message === 'string' ? message.toLowerCase() : '')
		}, { status: 200 });
	}
}

/**
 * Smart keyword-based fallback when Gemini API key is not configured
 */
function getFallbackResponse(msg) {
	if (msg.includes('brihadeeswarar') || msg.includes('thanjavur') || msg.includes('big temple')) {
		return `🏛️ **Brihadeeswarar Temple, Thanjavur**\n\nBuilt by Raja Raja Chola I (1003–1010 CE), this UNESCO World Heritage Site is the crown jewel of Chola architecture. The **216-foot vimana** (tower) is carved from a single piece of granite weighing 80 tonnes — lifted without any crane technology!\n\n**Main Deity:** Lord Shiva (Peruvudaiyar)\n**Timings:** 6:00 AM – 8:30 PM\n**Famous Food Nearby:** Thanjavur Ashoka Halwa 🍮`;
	}
	if (msg.includes('meenakshi') || msg.includes('madurai')) {
		return `🌸 **Meenakshi Amman Temple, Madurai**\n\nOne of the largest temples in India, dedicated to Goddess Meenakshi (Parvati) and Lord Sundareswarar (Shiva). Famous for its **14 towering gopurams** covered in thousands of colorful stucco sculptures.\n\n**Main Deity:** Goddess Meenakshi\n**Timings:** 5:00 AM – 9:30 PM\n**Best Festival:** Chithirai Thiruvizha (April–May)\n**Famous Food:** Madurai Jigarthanda 🥛`;
	}
	if (msg.includes('chola') || msg.includes('dynasty') || msg.includes('architecture')) {
		return `👑 **Chola Dynasty Architecture**\n\nThe Chola dynasty (9th–13th Century CE) mastered Dravidian architecture with:\n- **Towering stone vimanas** (central towers)\n- **Monolithic stone sculptures**\n- **Bronze casting excellence** (Nataraja statues)\n- **Exquisite mandapam** (pillared halls)\n\nKey temples: Brihadeeswarar (Thanjavur), Airavatesvara (Darasuram), Gangaikonda Cholapuram`;
	}
	if (msg.includes('festival') || msg.includes('karthigai') || msg.includes('shivaratri')) {
		return `🎭 **Major Tamil Nadu Temple Festivals**\n\n- **Karthigai Deepam** (Nov–Dec) — Tiruvannamalai: Giant beacon lit on Arunachala hill\n- **Chithirai Thiruvizha** (Apr–May) — Madurai: Celestial wedding of Meenakshi & Shiva\n- **Maha Shivaratri** (Feb–Mar) — Thanjavur: All-night prayers & Natyanjali dance\n- **Vaikunta Ekadasi** (Dec–Jan) — Srirangam: Opening of Paramapada Vaasal\n- **Thaipusam** (Jan–Feb) — Palani: Grand Kavadi festival`;
	}
	if (msg.includes('food') || msg.includes('eat') || msg.includes('halwa')) {
		return `🍛 **Famous Foods Near Tamil Nadu Temples**\n\n- **Thanjavur Ashoka Halwa** — Sweet made with wheat & ghee near Brihadeeswarar\n- **Madurai Jigarthanda** — Cool milk-based drink near Meenakshi Temple\n- **Palani Panchamritham** — Sacred prasadam (banana, honey, ghee mix) at Murugan Temple\n- **Tirunelveli Halwa** — Wheat halwa famous nationwide\n- **Pongal & Sambar Rice** — Traditional temple prasadam everywhere`;
	}
	return `🙏 **Vanakkam!** I'm your Tamil Nadu Temple AI Guide.\n\nI can tell you about:\n- 🏛️ Famous temples (Brihadeeswarar, Meenakshi, Shore Temple...)\n- 👑 Dynasties (Chola, Pallava, Pandya, Vijayanagara, Nayak)\n- 🎭 Festivals & timings\n- 🍛 Local foods & handicrafts\n- 🗺️ Travel tips & directions\n\nWhat would you like to explore? 😊`;
}

