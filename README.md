# 🚩 NaamDnya (नामज्ञा / नामयज्ञ) Mobile App

A cross-platform **React Native** application built for devotees performing "Ram Nam Jap" (chanting the holy name of Lord Ram). Supports individual devotees, household families, and satsang communities to record chanting counts, backdate entries, maintain dependent family profiles, join group chanting events, and track progress toward a collective **15 Crore** target.

---

## 🌟 Key Features

1. **Frictionless Mobile & OTP Authentication**
   - 10-digit mobile registration & OTP verification.
   - Long-lived session binding (subsequent app launches open directly without asking for OTP again).
2. **Sub-100ms Offline-First Jap Counter**
   - Large central circular counter display with tactile feedback (+ / - buttons).
   - Quick Mala batch shortcuts (`+108`, `+1008`).
   - Backdating feature to select past dates and log missed Jap counts.
3. **3-Language Localization (Marathi, Hindi, English)**
   - **Marathi (मराठी)** as the primary spiritual default.
   - Live real-time language switching across all screens without app restart.
4. **Household & Family Member Profiles**
   - Track counts for elderly parents or children on a single smartphone device.
   - Switch active profiles dynamically on the main counter dashboard.
5. **15 Crore (१५ कोटी) Campaign Progress**
   - Live progress gauge toward 150,000,000 cumulative target.
   - Personal contribution percentages & milestone badges.
6. **Submission History & Tabular Entry Tracking**
   - Summary metric cards (This Week, This Month, Total Cumulative).
   - Edit past entries to correct mistakes.
7. **Satsang & Group Chanting Events**
   - Create and join public/private community chanting events.
8. **Spiritual Wisdom & 10 Naam-Aparadh**
   - Comprehensive guide on the 10 Offenses against the Holy Name (दहा नाम-अपराध) in 3 languages.
9. **Firebase Integration with Demo Fallback Mode**
   - Cloud Firestore & Firebase Auth integration.
   - Automated Local Demo mode fallback when Firebase credentials are not yet added.

---

## 🚀 Step-by-Step Guide: How to Run the App

### Prerequisites
Make sure you have Node.js (v18+) installed on your computer.

### Step 1: Install Dependencies
Open your terminal in the project root directory and run:
```bash
npm install
```

### Step 2: Start the Expo Development Server
Run the standard Expo startup command:
```bash
npm start
```
Or to open directly in your web browser:
```bash
npm run web
```

### Step 3: Running on Mobile Devices

#### Option A: Running on Android / iOS via Expo Go (Physical Phone)
1. Install **Expo Go** from the Google Play Store (Android) or Apple App Store (iOS).
2. Scan the QR Code displayed in your terminal after running `npm start`.
3. The NaamDnya app will load instantly on your phone!

#### Option B: Running on Android Emulator / iOS Simulator
- **Android:** Ensure Android Studio is installed and emulator is running, then press `a` in the terminal.
- **iOS (Mac only):** Press `i` in the terminal to launch Xcode iOS Simulator.

---

## 🔥 Firebase Setup Guide (Cloud Firestore & Auth)

The application comes pre-configured with a **Local Demo Mode Fallback** so it works immediately out-of-the-box using local persistent storage (`AsyncStorage`).

To connect your own live Firebase backend:

### Step 1: Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and name it `naam-dnya-app`.
3. In the Firebase Console, navigate to **Build -> Authentication** and enable **Phone** (or Anonymous / Email) sign-in.
4. Navigate to **Build -> Firestore Database** and click **Create Database** (Start in Test mode or Production mode).

### Step 2: Add Firebase Credentials
Open `src/config/firebase.ts` in your code editor and update the `firebaseConfig` object with your API keys from Firebase Console:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```
Alternatively, set environment variables in a `.env` file:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_FIREBASE_API_KEY
EXPO_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
```

Once updated, the app will automatically switch from `OFFLINE` (Local Demo) to `ONLINE` (Cloud Firestore Sync)!

---

## 📁 Project Architecture & Data Models

- `src/types/index.ts`: TypeScript interfaces for `DevoteeUser`, `DependentMember`, `JapEntry`, `SatsangGroup`, and `SpiritualArticle`.
- `src/config/firebase.ts`: Firebase Auth & Cloud Firestore initialization with fallback.
- `src/context/`:
  - `LanguageContext.tsx`: i18n localization engine (MR, HI, EN).
  - `AuthContext.tsx`: Phone/OTP authentication & devotee user profile management.
  - `JapContext.tsx`: Counter state, sub-100ms response time, family profile switching, history log, and Firestore sync.
- `src/screens/`:
  - `SplashOnboardingScreen.tsx` (Screen 1 & 2)
  - `LanguageSelectScreen.tsx` (Screen 3)
  - `AuthProfileScreen.tsx` (Screen 4, 5 & 6)
  - `CounterDashboardScreen.tsx` (Screen 7 - Core Counter & Arpan)
  - `CampaignProgressScreen.tsx` (Screen 8 - 15 Crore Target)
  - `HistoryTrackingScreen.tsx` (Screen 9 - Tabular History & Log)
  - `FamilyProfilesScreen.tsx` (Screen 10 - Household Dependents)
  - `SatsangGroupScreen.tsx` (Screen 11 - Group Events)
  - `SpiritualContentScreen.tsx` (Screen 12 - 10 Naam-Aparadh)
  - `SettingsScreen.tsx` (Screen 13 - Language Switcher & Config)

---

## 🛠️ Validation & Verification Commands

```bash
# Check TypeScript types
npx tsc --noEmit

# Test Web Export
npx expo export
```

Jai Shri Ram! 🚩
