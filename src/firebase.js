import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// ============================================================
// FIREBASE SETUP INSTRUCTIONS
// ============================================================
// 1. Go to https://console.firebase.google.com
// 2. Click "Create a project" → name it "steam-and-bean"
// 3. Disable Google Analytics (optional) → Create Project
//
// Enable Authentication:
// 4. In the left sidebar, click "Authentication" → "Get Started"
// 5. Click "Email/Password" → Enable it → Save
//
// Enable Firestore:
// 6. In the left sidebar, click "Firestore Database" → "Create database"
// 7. Select "Start in test mode" → Choose your region → Enable
//
// Get your config:
// 8. Click the gear icon ⚙️ → "Project settings"
// 9. Scroll down to "Your apps" → Click the web icon (</>)
// 10. Register app name "steam-and-bean-web" → Register
// 11. Copy the firebaseConfig object below
//
// Set Firestore Rules (in Firestore → Rules tab):
//   rules_version = '2';
//   service cloud.firestore {
//     match /databases/{database}/documents {
//       match /customers/{userId} {
//         allow read: if request.auth != null;
//         allow write: if request.auth != null;
//       }
//     }
//   }
//
// Create an admin account:
// 12. Sign up through the app's admin login page
// 13. In Firestore, manually create a document:
//     Collection: "admins" → Document ID: (the admin user's UID)
//     Fields: { email: "admin@steamandbean.com", role: "admin" }
//
// Or use the Firebase Console → Authentication to find the UID
// after the admin signs up, then create the admins document.
// ============================================================

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
