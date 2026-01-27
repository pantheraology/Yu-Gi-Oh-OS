import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Helper to safely access environment variables in different environments (Vite/CRA/ESM)
const getEnv = (key: string) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    return import.meta.env[key];
  }
  return undefined;
};

// Configuration via Environment Variables
// Ensure these start with VITE_ in your .env
const apiKey = getEnv('VITE_FIREBASE_API_KEY');
const authDomain = getEnv('VITE_FIREBASE_AUTH_DOMAIN');
const projectId = getEnv('VITE_FIREBASE_PROJECT_ID');
const storageBucket = getEnv('VITE_FIREBASE_STORAGE_BUCKET');
const messagingSenderId = getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
const appId = getEnv('VITE_FIREBASE_APP_ID');

// Provide fallback mock configuration to allow app to render even without env vars
const firebaseConfig = {
  apiKey: apiKey || "mock-api-key",
  authDomain: authDomain || "mock.firebaseapp.com",
  projectId: projectId || "mock-project",
  storageBucket: storageBucket || "mock.appspot.com",
  messagingSenderId: messagingSenderId || "00000000000",
  appId: appId || "1:00000000000:web:0000000000000000000000"
};

if (!apiKey) {
  console.warn("DuelOS: Firebase configuration missing. Using mock config. Authentication and Cloud features will be disabled.");
}

// Initialize Firebase
// Check if apps are already initialized to avoid "already exists" errors in hot-reload or duplicate import scenarios
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Export Services
export const auth = getAuth(app);
export const db = getFirestore(app);