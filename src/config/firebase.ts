import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Read credentials securely from EXPO_PUBLIC environment configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyD8wTarW_ydtdRRNZAk6Kb6SB8hF7MwxpA",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "naamyadyna.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "naamyadyna",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "naamyadyna.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "637416473852",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:637416473852:web:5a4704ed7cb693edfac379"
};

const isValidFirebaseKey =
  Boolean(firebaseConfig.apiKey) &&
  firebaseConfig.apiKey.length > 20 &&
  !firebaseConfig.apiKey.includes("YOUR_") &&
  !firebaseConfig.apiKey.includes("DemoKey");

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isDemoMode = !isValidFirebaseKey;

if (isValidFirebaseKey) {
  try {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }

    // Safely initialize React Native Firebase Auth with AsyncStorage persistence
    try {
      const authModule = require('firebase/auth');
      if (authModule && typeof authModule.getReactNativePersistence === 'function') {
        auth = initializeAuth(app, {
          persistence: authModule.getReactNativePersistence(AsyncStorage),
        });
      } else {
        auth = getAuth(app);
      }
    } catch (authErr) {
      try {
        auth = getAuth(app);
      } catch (getAuthErr) {
        if (__DEV__) {
          console.warn('[Firebase] Auth initialization fallback:', getAuthErr);
        }
      }
    }

    db = getFirestore(app);
    isDemoMode = false;
    if (__DEV__) {
      console.log('[Firebase] Cloud Firestore & Auth initialized online for project:', firebaseConfig.projectId);
    }
  } catch (error: any) {
    if (__DEV__) {
      console.error('[Firebase] Initialization failed:', error?.message || error);
    }
    isDemoMode = true;
  }
} else {
  if (__DEV__) {
    console.log('[Firebase] Running in Local Demo Mode.');
  }
}

export { app, auth, db, isDemoMode, firebaseConfig };
