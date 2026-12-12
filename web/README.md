# GRAVITAS Gym Tracker PWA

GRAVITAS is a premium, dark-themed, local-first Progressive Web Application (PWA) designed for tracking gym workouts, scheduling routine splits, and guiding exercises with detailed form instructions and video streams. 

The application is built using **vanilla JavaScript, HTML5, and CSS3** (no heavy frameworks) to guarantee lightning-fast performance, full offline capability, and easy customization.

For the main workspace documentation, see the root [README.md](../README.md).

---

## 🚀 Key Features

*   **Local-First & Offline Ready:** All workout plans, logs, settings, and custom exercises are saved instantly to the browser's `localStorage`. You can track your workouts in the gym without an internet connection.
*   **Firebase Cloud Sync & Secure Auth:** Optional registration/login using Firebase Authentication. Once logged in, your workout history, active splits, and settings sync automatically in the status background to Google Cloud Firestore.
*   **Comprehensive Exercise Database:** Includes a pre-seeded library of **542 unique exercises** covering all muscle groups, complete with equipment labels and difficulty ratings.
*   **Form & Technique Guides:**
    *   **In-App YouTube Streaming:** Watch curated tutorials directly inside the app.
    *   **Jeet Selal Priority Search:** Fallback searches automatically prioritize YouTube Shorts and videos by fitness creator *Jeet Selal* for quality Hinglish guidance.
    *   **Interactive Muscle Map:** High-contrast SVG body maps that visually highlight target muscle groups in accent color.
    *   **Bench Angle Indicator:** Displays optimal bench inclination/decline degrees (e.g. `30° – 45° Incline`) with a visual tilted bench simulator.
*   **Active Workout Steppers:**
    *   **Weight Steppers:** Quick `+` and `-` buttons to adjust weights in `2.5 kg` steps.
    *   **Reps Steppers:** Quick `+` and `-` buttons to adjust reps by `1`.
*   **Safe Workout Deletion:** Built-in 3-second long-press safeguard on history items to prevent accidental session deletions.

---

## 📁 File Structure & Architecture

All application files are located in this `/web` directory:

*   `index.html`: Single-page shell & modal structures
*   `app.js`: Core application logic, routing, & UI render loop
*   `data.js`: Database seed data containing 542 exercises
*   `exercise-guides.js`: Step-by-step form guides & YouTube IDs
*   `styles.css`: Custom dark theme and responsive glassmorphism styles
*   `service-worker.js`: PWA caching logic for offline use
*   `manifest.webmanifest`: PWA installation configurations
*   `firebase-config.js`: Firebase credentials and configuration
*   `firebase-sync.js`: Background Firestore sync & Auth listeners
*   `icon.svg`: App launcher icon

---

## 🛠 How to Run & Test Locally

Since it is a vanilla JS application, you do not need to install node packages or run a build step. However, because it uses ES modules and service workers, it **must be served via HTTP/HTTPS** (opening index.html directly from your file system via `file://` will cause CORS/Service Worker blocks).

### Option 1: Using Node.js (Recommended)
If you have Node.js installed, run a static server in this folder:
```bash
# Install a light server globally
npm install -g serve

# Serve this folder
serve .
```

### Option 2: Using Python
If you have Python installed:
```bash
# Python 3
python -m http.server 8000
```

Open `http://localhost:8000` (or the port specified) in your browser.

---

## 🔥 Firebase Configuration & Firestore Security Rules

To wire up the cloud backup database:

1.  Create a project on the [Firebase Console](https://console.firebase.google.com/).
2.  Enable **Authentication** (under Build) and activate **Email/Password** sign-in.
3.  Create a **Firestore Database** and choose a location.
4.  Copy your Web App configurations and paste them into `firebase-config.js`:
    ```javascript
    window.firebaseConfig = {
      apiKey: "YOUR_API_KEY",
      authDomain: "YOUR_AUTH_DOMAIN",
      projectId: "YOUR_PROJECT_ID",
      storageBucket: "YOUR_STORAGE_BUCKET",
      messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
      appId: "YOUR_APP_ID"
    };
    ```
5.  Set your Firestore **Security Rules** to restrict users to only access their own private data:
    ```javascript
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        match /users/{userId}/{allPaths=**} {
          allow read, write: if request.auth != null && request.auth.uid == userId;
        }
      }
    }
    ```
