# SehatSathi AI (صحت ساتھی) 💊🤖

SehatSathi AI is a polished, competition-ready, high-fidelity MVP mobile application designed as an AI-powered health companion for Pakistani families, students, and elderly users. It helps users understand health symptoms, analyze medical lab reports, manage medicine reminder alarms, and dispatch emergency SOS alerts.

The application is written in **TypeScript** (fully type-safe) and styled using **NativeWind v4** (Tailwind CSS for React Native) to provide a premium, modern startup-level aesthetic.

---

## 🌟 Core Features

### 1. Bilingual Support (Urdu / English Toggle) 🇵🇰
*   A global localization hook enables toggling the entire interface between English and Urdu.
*   Translates card headers, navigation tabs, buttons, labels, and AI chatbot clinical advice on the fly.
*   Includes beautiful localized touches like "Assalam-o-Alaikum" greetings in Urdu mode.

### 2. User Authentication & Profile
*   Firebase Authentication handles login and registrations.
*   User profiles (Name, Age, Blood Group, Emergency Contact) are stored inside Firestore.
*   **Soft-Fail Fallback:** If no Firebase config is present, the app automatically runs in a local sandbox mode using `AsyncStorage` to persist accounts and profiles.

### 3. AI Health Chatbot
*   Empathetic clinical advisor that answers health queries, describes symptoms, and lists precautions.
*   Uses a direct lightweight REST call to the **Google Gemini 1.5 Flash API**.
*   **Intelligent Local Simulator:** If no Gemini API key is configured, an offline keyword-matching engine parses queries (e.g. "headache", "sar dard", "fever", "bukhar") and replies with detailed medical insights in English or Urdu.
*   Includes a prominent medical liability disclaimer banner.

### 4. Medical Report Scanner (OCR + AI Analysis)
*   Integrates `expo-image-picker` to let users upload or capture clinical lab reports.
*   Simulates text extraction (OCR) and runs clinical parameter analysis.
*   Returns key markers (e.g. Hemoglobin, Vitamin D, Cholesterol) with color-coded status pills (Low / Normal / High) and physician-curated dietary/exercise recommendations.
*   Cycles through multiple health profiles (Anemic, Vitamin D deficient, Cardiovascular) for rich testing dynamics.

### 5. Medicine Reminder Alarms
*   Enables scheduling daily repeating reminder alerts for medications (Name, Dosage, and Time).
*   Registers alarm notifications using `expo-notifications`.
*   Supports full creation, rendering, and removal/cancellation flows. Reminders persist in storage.

### 6. Emergency SOS Dispatcher
*   Prominent pulsing red SOS button.
*   Queries `expo-location` to resolve real-time GPS coordinates (latitudes/longitudes).
*   Automatically configures and prepares an SMS preset with a direct Google Maps link to the current coordinates, targeted directly to the user's saved Emergency Contact.

---

## 🛠️ Technology Stack
*   **Framework:** React Native (Expo SDK 56)
*   **Language:** TypeScript (Strict type safety, 0 compiler errors)
*   **Styling:** NativeWind v4 (Tailwind CSS), Expo Linear Gradient
*   **Animations:** React Native Reanimated (layout transitions & fades), Animated API
*   **Navigation:** React Navigation (Native Stack)
*   **Icons:** Lucide React Native

---

## 📁 Project Structure
```text
src/
├── components/          # Reusable UI elements (Button, Card, Input, Loading)
├── context/             # App-wide states (AuthContext, LanguageContext)
├── navigation/          # Navigation flows (AuthStack, AppStack, AppNavigator)
├── screens/             # UI screens (Splash, Login, Register, Dashboard, Chat, etc.)
├── services/            # API & Native services (firebase, aiService, ocrService, notificationService)
├── types/               # TypeScript interfaces (index.ts)
global.css               # Tailwind directives
tailwind.config.js       # NativeWind Tailwind configuration
metro.config.js          # NativeWind Metro bundler preset
babel.config.js          # NativeWind and Reanimated compiler plugins
App.tsx                  # Root bootstrapping file
```

---

## 🚀 Getting Started

### 1. Install Dependencies
Clone the repository and install packages:
```bash
npm install
```

### 2. Set Up Environment Variables (Optional)
To run with live production cloud integrations, create an `.env` file in the root of the project:
```env
# Firebase Credentials
EXPO_PUBLIC_FIREBASE_API_KEY="YOUR_API_KEY"
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN="YOUR_PROJECT.firebaseapp.com"
EXPO_PUBLIC_FIREBASE_PROJECT_ID="YOUR_PROJECT"
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET="YOUR_PROJECT.appspot.com"
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="YOUR_MESSAGING_SENDER_ID"
EXPO_PUBLIC_FIREBASE_APP_ID="YOUR_APP_ID"

# Gemini AI Key
EXPO_PUBLIC_GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

> [!NOTE]
> **No API Keys? No Problem!**
> If you do not create an `.env` file, the app detects the empty keys, launches a custom mock service layer, and works **100% locally**. The login, database, profile save, report scanner, and AI chatbot will all be fully interactive and functional.

### 3. Run the Development Server
Launch Metro:
```bash
npx expo start
```

Press:
*   `a` to run on an Android Emulator (requires Android Studio).
*   `i` to run on an iOS Simulator (requires macOS and Xcode).
*   Use the **Expo Go** app on your physical iOS or Android device by scanning the QR code in your terminal.
