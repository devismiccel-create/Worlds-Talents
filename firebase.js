// Firebase Web SDK config: Firebase Console > Project settings > Your apps > Web app.
// Firebase web config bukan service-account secret. Jangan pernah memasukkan service account JSON ke frontend.
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAB4ve8l9hgLCwOmOybejGfxu5Yzz4qey0",
  authDomain: "wanderer-s-talent.firebaseapp.com",
  projectId: "wanderer-s-talent",
  storageBucket: "wanderer-s-talent.firebasestorage.app",
  messagingSenderId: "775074304068",
  appId: "1:775074304068:web:67f8c91dbfb0a888352c11",
  measurementId: "G-1QJC974620"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(v => v && !String(v).startsWith("ISI_"));
const app = firebaseConfigured ? (getApps()[0] || initializeApp(firebaseConfig)) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export { GoogleAuthProvider, signInWithPopup, signInAnonymously };
