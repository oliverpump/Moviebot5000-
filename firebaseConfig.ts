// =================================================================
// IMPORTANT SECURITY NOTICE
// =================================================================
// The configuration object below is intended for client-side use.
// It is normal for these keys to be publicly visible in your web app's source code.
//
// The warning you saw about "Database Secrets" and the "Firebase Admin SDK"
// applies to backend/server environments, not to client-side applications like this one.
// This application correctly uses the Firebase Client SDK.
//
// HOWEVER, because this information is public, you MUST secure your Firebase project
// by using Firestore Security Rules and enabling Firebase App Check.
//
// 1. Firestore Security Rules:
//    - Go to your Firebase Console -> Firestore Database -> Rules.
//    - Ensure your rules only allow authenticated users to read/write data they
//      are supposed to access. Avoid rules that allow public access.
//    - Learn more: https://firebase.google.com/docs/firestore/security/get-started
//
// 2. Firebase App Check:
//    - App Check protects your backend resources from abuse by ensuring
//      requests come from your actual app, blocking things like bots.
//    - Go to your Firebase Console -> Build -> App Check.
//    - Set it up for your web app using reCAPTCHA v3.
//    - Learn more: https://firebase.google.com/docs/app-check
// =================================================================

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyCrnmg7t-HrNv4u7wJqomtH2jgivyT7Pa4",
  authDomain: "moviebot-5000.firebaseapp.com",
  projectId: "moviebot-5000",
  storageBucket: "moviebot-5000.firebasestorage.app",
  messagingSenderId: "244097614641",
  appId: "1:244097614641:web:d4ca028a1e88ef5ad2a610",
  measurementId: "G-CBLHRFQYWQ"
};

// This check determines if the Firebase setup screen should be shown.
// It's a simple check to see if the apiKey is present.
export const isFirebaseConfigured = !!firebaseConfig.apiKey;