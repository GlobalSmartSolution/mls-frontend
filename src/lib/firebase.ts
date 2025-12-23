// src/lib/firebase.ts

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * Ensure we only initialize Firebase when env vars exist.
 * This prevents crashes in misconfigured local/dev environments.
 */
function hasFirebaseConfig(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

// Initialize exactly once
const app =
  hasFirebaseConfig()
    ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
    : null;

// Export nullable instances (callers must guard)
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
