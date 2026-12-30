// Message store for Living Legacy TN Temple Archive Contact Admin feature
// Provides local storage persistence with fallback demo messages and real-time reactive sync

const STORAGE_KEY_MESSAGES = 'tn_temple_messages_archive';

const DEFAULT_MESSAGES = [
	{
		messageId: 'MSG-1001',
		userId: 'user-client-id',
		userName: 'Devotee Pilgrim',
		userEmail: 'pilgrim@tamilnadu.heritage',
		category: 'COMMENT',
		subject: 'Temple Architecture Guidance',
		templeName: 'Brihadisvara Temple (Thanjavur)',
		message: 'The details on the Chola era vimana and fresco paintings are wonderful. Thank you for this archive.',
		status: 'Resolved',
		createdAt: '2026-09-28T10:30:00.000Z',
		adminReply: 'Thank you for your warm appreciation! We are continuously adding more historical inscriptions.',
		repliedAt: '2026-09-28T14:15:00.000Z'
	},
	{
		messageId: 'MSG-1002',
		userId: 'user-client-id',
		userName: 'Devotee Pilgrim',
		userEmail: 'pilgrim@tamilnadu.heritage',
		category: 'COMPLAINT',
		subject: 'Temple timing discrepancy on holidays',
		templeName: 'Kapaleeshwarar Temple (Mylapore, Chennai)',
		message: 'Please update the evening pooja schedule for festive Fridays as darshan timings extend past 9:00 PM.',
		status: 'Pending',
		createdAt: '2026-09-29T09:15:00.000Z',
		adminReply: '',
		repliedAt: null
	}
];

class MessageStore {
	messages = $state([]);
	unreadCount = $derived(this.messages.filter(m => m.status === 'Pending').length);

	constructor() {
		if (typeof window !== 'undefined') {
			this.loadMessages();
		}
	}

	loadMessages() {
		try {
			const data = localStorage.getItem(STORAGE_KEY_MESSAGES);
			if (data) {
				this.messages = JSON.parse(data);
			} else {
				this.messages = DEFAULT_MESSAGES;
				this.saveMessages();
			}
		} catch (e) {
			console.error('Failed to parse messages from localStorage:', e);
			this.messages = DEFAULT_MESSAGES;
		}
	}

	saveMessages() {
		if (typeof window !== 'undefined') {
			try {
				localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(this.messages));
			} catch (e) {
				console.error('Failed to save messages to localStorage:', e);
			}
		}
	}

	// Submit a new user message
	sendMessage({ userId, userName, userEmail, category, subject, templeName, message }) {
		if (!message || !subject || !category) {
			throw new Error('Please fill in all required fields.');
		}

		const messageId = 'MSG-' + Math.floor(100000 + Math.random() * 900000);
		const newRecord = {
			messageId,
			userId: userId || 'user-anonymous',
			userName: userName || 'Devotee',
			userEmail: userEmail || 'user@temple.portal',
			category: category.toUpperCase(), // 'COMMENT' | 'COMPLAINT' | 'GENERAL MESSAGE'
			subject: subject.trim(),
			templeName: (templeName || '').trim(),
			message: message.trim(),
			status: 'Pending', // 'Pending' | 'Read' | 'Resolved'
			createdAt: new Date().toISOString(),
			adminReply: '',
			repliedAt: null
		};

		this.messages = [newRecord, ...this.messages];
		this.saveMessages();
		return newRecord;
	}

	// Admin update reply and status
	replyToMessage(messageId, replyText, status = 'Resolved') {
		if (!replyText || !replyText.trim()) {
			throw new Error('Reply message cannot be empty.');
		}

		this.messages = this.messages.map(msg => {
			if (msg.messageId === messageId) {
				return {
					...msg,
					adminReply: replyText.trim(),
					repliedAt: new Date().toISOString(),
					status: status || 'Resolved'
				};
			}
			return msg;
		});

		this.saveMessages();
	}

	// Update status (e.g., mark Read or Resolved)
	updateStatus(messageId, newStatus) {
		this.messages = this.messages.map(msg => {
			if (msg.messageId === messageId) {
				return {
					...msg,
					status: newStatus
				};
			}
			return msg;
		});

		this.saveMessages();
	}

	// Get messages for a specific user
	getUserMessages(userId, userEmail) {
		return this.messages.filter(msg => 
			(userId && msg.userId === userId) || 
			(userEmail && msg.userEmail?.toLowerCase() === userEmail?.toLowerCase())
		);
	}
}

export const messageStore = new MessageStore();
