# 🩺 SehatSathi AI

<p align="center">
  <b>Your AI-Powered Health Companion</b>
</p>

<p align="center">
  A smart mobile healthcare assistant designed to make health information simple, accessible, and available for everyone.
</p>


## 📱 Overview

**SehatSathi AI** is a mobile health companion application built with **React Native** that helps users understand health information, manage medicines, analyze medical reports, and access emergency support.

The application is designed especially for everyday users who may struggle with:

- Understanding medical reports
- Remembering medicines
- Finding basic health guidance
- Managing family health information
- Accessing emergency assistance

The goal of SehatSathi AI is to bridge the gap between technology and healthcare by providing a simple, user-friendly digital health assistant.

---

# ✨ Features

## 🤖 AI Health Assistant

Users can chat with an AI-powered health assistant.

Features:

- Ask health-related questions
- Get easy-to-understand explanations
- Supports general health guidance
- Chat-style conversation interface


Example:

```

User:
I have headache and weakness

AI:
Possible causes can include dehydration,
stress, or lack of sleep.

If symptoms become severe,
consult a healthcare professional.

```

> Note: SehatSathi AI provides general information and does not replace professional medical advice.


---

# 📄 Medical Report Scanner

Users can upload medical reports and receive simplified analysis.

Features:

- Upload report images
- Extract health information
- Generate readable summaries
- Highlight important values


Example:

```

Hemoglobin:
Low

Vitamin D:
Low

Recommendation:
Consult a healthcare professional.

```


---

# 💊 Medicine Reminder

A medicine management system to help users stay consistent.

Features:

- Add medicines
- Set dosage information
- Schedule reminders
- Track daily medicines


Example:

```

Medicine:
Vitamin D

Time:
8:00 PM

Status:
Pending

```


---

# 🚨 Emergency SOS

Quick emergency assistance feature.

Features:

- One-tap emergency button
- Location access
- Emergency contact support
- SMS assistance


Designed for situations where users need immediate help.


---

# 👨‍👩‍👦 Family Health Profiles

Users can manage health information for family members.

Store:

- Name
- Age
- Blood group
- Emergency contact


Useful for families managing elderly or children's health.


---

# 🌐 Language Support

Supports:

- English
- Urdu


Designed to make healthcare technology more accessible for Pakistani users.


---

# 🛠️ Tech Stack

## Frontend

- React Native
- Expo
- TypeScript
- React Navigation
- NativeWind (Tailwind CSS)
- React Native Reanimated


## Backend

Firebase:

- Firebase Authentication
- Cloud Firestore
- Firebase Storage


## AI Integration

AI-powered assistant integration using API-based architecture.


## Device Features

Expo libraries:

- Expo Notifications
- Expo Location
- Expo Image Picker
- Expo SMS


---

# 🏗️ Project Architecture


```

SehatSathiAI/

src/

├── components/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   └── Loader.tsx

├── screens/

│   ├── HomeScreen.tsx
│   ├── ChatScreen.tsx
│   ├── ReportScreen.tsx
│   ├── MedicineScreen.tsx
│   ├── ProfileScreen.tsx
│   └── EmergencyScreen.tsx

├── services/

│   ├── firebase.ts
│   ├── aiService.ts
│   └── notificationService.ts

├── navigation/

│   └── AppNavigator.tsx

├── hooks/

├── utils/

└── types/

App.tsx

````


---

# 🚀 Getting Started

## Requirements

Install:

- Node.js
- npm
- Expo CLI
- Android Studio / Expo Go


Check Node:

```bash
node -v
````

Check npm:

```bash
npm -v
```

---

# Installation

Clone repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Move into project:

```bash
cd SehatSathiAI
```

Install dependencies:

```bash
npm install
```

---

# Environment Setup

Create a `.env` file:

```
EXPO_PUBLIC_FIREBASE_API_KEY=

EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=

EXPO_PUBLIC_FIREBASE_PROJECT_ID=

EXPO_PUBLIC_AI_API_KEY=
```

Add your Firebase credentials.

---

# Run Application

Start Expo:

```bash
npx expo start
```

Run Android:

```bash
npm run android
```

Run iOS:

```bash
npm run ios
```

---

# 🔥 Firebase Setup

1. Create Firebase project

2. Enable:

```
Authentication
Firestore Database
Storage
```

3. Add Android/iOS app

4. Add configuration keys

5. Restart application

---

# 🎨 Design Philosophy

SehatSathi AI follows:

* Minimal UI
* Healthcare-focused design
* Accessibility-first approach
* Simple navigation
* Modern mobile experience

The interface is designed for users with different levels of technical experience.

---

# 🎯 Future Improvements

Planned features:

* Real OCR medical report extraction
* Doctor consultation system
* AI voice assistant
* Health tracking dashboard
* Wearable device integration
* Nearby hospital finder
* Appointment booking
* AI-powered symptom tracking

---

# 🏆 Project Motivation

Healthcare information should be simple and accessible.

Many people struggle with understanding medical information because of:

* Complex medical terminology
* Limited healthcare awareness
* Lack of digital assistance

SehatSathi AI aims to use technology to make healthcare easier for everyone.

---

# 👨‍💻 Developer

Built with ❤️ using React Native.

Project Type:

Mobile Application Competition Project

---

# ⚠️ Disclaimer

This application is not a replacement for professional medical consultation.

Always consult a qualified healthcare professional for medical decisions.

```


