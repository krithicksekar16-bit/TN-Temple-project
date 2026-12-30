// 100% Pure Client-Side Frontend Auth Store (No backend database required)

const STORAGE_KEY_USER = 'tn_temple_frontend_user';
const STORAGE_KEY_PROFILE = 'tn_temple_frontend_profile';
const STORAGE_KEY_ACCOUNTS = 'tn_temple_frontend_registered_accounts';

class AuthStore {
	user = $state(null);
	profile = $state(null);
	loading = $state(true);
	isAdmin = $derived(this.profile?.role === 'admin');

	constructor() {
		if (typeof window !== 'undefined') {
			this.restoreSession();
		} else {
			this.loading = false;
		}
	}

	restoreSession() {
		try {
			const savedUser = localStorage.getItem(STORAGE_KEY_USER);
			const savedProfile = localStorage.getItem(STORAGE_KEY_PROFILE);
			if (savedUser && savedProfile) {
				this.user = JSON.parse(savedUser);
				this.profile = JSON.parse(savedProfile);
			}
		} catch (e) {
			console.warn('Frontend Session restore warning:', e);
		} finally {
			this.loading = false;
		}
	}

	saveSession(user, profile) {
		this.user = user;
		this.profile = profile;
		if (typeof window !== 'undefined') {
			localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
			localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
		}
	}

	async login(email, password) {
		this.loading = true;
		await new Promise(r => setTimeout(r, 300)); // Smooth local delay

		const isDefaultAdmin = email.toLowerCase() === 'admin@tntemples.gov.in';

		// Retrieve registered accounts stored locally in browser
		let registeredAccounts = [];
		try {
			const savedAccounts = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
			if (savedAccounts) registeredAccounts = JSON.parse(savedAccounts);
		} catch (e) {}

		const foundAccount = registeredAccounts.find(acc => acc.email.toLowerCase() === email.toLowerCase());

		const role = foundAccount ? foundAccount.role : (isDefaultAdmin ? 'admin' : 'user');

		const user = {
			uid: foundAccount ? foundAccount.uid : (isDefaultAdmin ? 'admin-client-id' : 'user-client-id'),
			email,
			isClientOnly: true
		};

		const profile = {
			uid: user.uid,
			name: foundAccount ? foundAccount.name : (isDefaultAdmin ? 'TN Temple Administrator' : email.split('@')[0]),
			email,
			role,
			createdAt: foundAccount ? foundAccount.createdAt : new Date().toISOString(),
			favorites: []
		};

		this.saveSession(user, profile);
		this.loading = false;
		return profile;
	}

	async register(name, email, password) {
		this.loading = true;
		await new Promise(r => setTimeout(r, 400));

		const isDefaultAdmin = email.toLowerCase() === 'admin@tntemples.gov.in';
		const role = isDefaultAdmin ? 'admin' : 'user';
		const uid = 'user-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);

		const newAccount = {
			uid,
			name,
			email,
			role,
			createdAt: new Date().toISOString()
		};

		// Save to frontend browser storage
		try {
			let registeredAccounts = [];
			const savedAccounts = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
			if (savedAccounts) registeredAccounts = JSON.parse(savedAccounts);
			registeredAccounts.push(newAccount);
			localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(registeredAccounts));
		} catch (e) {}

		const user = { uid, email, isClientOnly: true };
		const profile = { ...newAccount, favorites: [] };

		this.saveSession(user, profile);
		this.loading = false;
		return profile;
	}

	async registerAdmin(name, email, password) {
		this.loading = true;
		await new Promise(r => setTimeout(r, 400));

		const role = 'admin';
		const uid = 'admin-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);

		const newAccount = {
			uid,
			name,
			email,
			role,
			createdAt: new Date().toISOString()
		};

		// Save to frontend browser storage
		try {
			let registeredAccounts = [];
			const savedAccounts = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
			if (savedAccounts) registeredAccounts = JSON.parse(savedAccounts);
			registeredAccounts.push(newAccount);
			localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(registeredAccounts));
		} catch (e) {}

		const user = { uid, email, isClientOnly: true };
		const profile = { ...newAccount, favorites: [] };

		this.saveSession(user, profile);
		this.loading = false;
		return profile;
	}

	async logout() {
		this.user = null;
		this.profile = null;
		if (typeof window !== 'undefined') {
			localStorage.removeItem(STORAGE_KEY_USER);
			localStorage.removeItem(STORAGE_KEY_PROFILE);
		}
	}
}

export const authState = new AuthStore();
export default authState;
