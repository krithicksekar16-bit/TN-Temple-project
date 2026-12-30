// Speech synthesis voice helper for Tamil Nadu Temple Archive
// Uses standard Web Speech API (window.speechSynthesis) with robust async voice loading and retry

let cachedVoices = [];

// Helper to reliably load browser voices
function getAvailableVoices() {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
	if (cachedVoices.length > 0) return cachedVoices;
	cachedVoices = window.speechSynthesis.getVoices() || [];
	return cachedVoices;
}

// Pre-load voices event listener
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
	window.speechSynthesis.onvoiceschanged = () => {
		cachedVoices = window.speechSynthesis.getVoices() || [];
	};
}

export function speakText(text, options = {}) {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
		console.warn('SpeechSynthesis API not supported in this browser environment.');
		return false;
	}

	try {
		if (!text || !text.trim()) return false;

		// Cancel any pending speech to prevent queuing lag
		window.speechSynthesis.cancel();

		// Resume in case browser paused audio engine
		if (window.speechSynthesis.paused) {
			window.speechSynthesis.resume();
		}

		const utterance = new SpeechSynthesisUtterance(text.trim());
		utterance.rate = options.rate || 0.95;
		utterance.pitch = options.pitch || 1.0;
		utterance.volume = options.volume || 1.0;

		const voices = getAvailableVoices();
		if (voices && voices.length > 0) {
			const preferredVoice = voices.find(v => 
				(v.lang === 'en-IN' || v.lang === 'en-GB' || v.lang.startsWith('en')) && 
				(v.name.includes('India') || v.name.includes('Natural') || v.name.includes('Google'))
			) || voices.find(v => v.lang.startsWith('en')) || voices[0];
			
			if (preferredVoice) {
				utterance.voice = preferredVoice;
			}
		}

		// Speak immediately within current user gesture context
		window.speechSynthesis.speak(utterance);
		return true;
	} catch (e) {
		console.error('SpeechSynthesis execution error:', e);
		return false;
	}
}

// Speak welcome message for authenticated user or admin
export function speakWelcome(name, role = 'user') {
	const cleanName = (name || '').trim();
	if (!cleanName) return;

	let message = '';
	if (role === 'admin') {
		message = `Welcome ${cleanName}. You are logged in as an administrator.`;
	} else {
		message = `Welcome ${cleanName}.`;
	}

	speakText(message);
}
