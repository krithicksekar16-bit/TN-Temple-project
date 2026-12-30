import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Fallback config for demo purposes so it works without setup on localhost
const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "mock-api-key-for-local-demo-12345",
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "tn-temple-project.firebaseapp.com",
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "tn-temple-project",
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "tn-temple-project.appspot.com",
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
	appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:mockappid"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
