import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Replace these values with your actual Firebase Console project credentials
// Or pass them through process.env / EXPO_PUBLIC_FIREBASE_* variables
const firebaseConfig = {
  apiKey: "AIzaSyD8wTarW_ydtdRRNZAk6Kb6SB8hF7MwxpA",
  authDomain: "naamyadyna.firebaseapp.com",
  projectId: "naamyadyna",
  storageBucket: "naamyadyna.firebasestorage.app",
  messagingSenderId: "637416473852",
  appId: "1:637416473852:web:5a4704ed7cb693edfac379"
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isDemoMode = true;

try {
  if (firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("DemoKey")) {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }
    auth = getAuth(app);
    db = getFirestore(app);
    isDemoMode = false;
    console.log("Firebase initialized successfully with Cloud Firestore & Auth! Project ID:", firebaseConfig.projectId);
  } else {
    console.log("Firebase running in Local Demo Mode.");
  }
} catch (error) {
  console.warn("Firebase initialization warning:", error);
  isDemoMode = true;
}

export { app, auth, db, isDemoMode, firebaseConfig };
