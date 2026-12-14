// firebase-config.js
// Konfigurasi Firebase KDKMP - Proyek: kdkmp-f5e2c
// Menggunakan CDN ES Module (tanpa build tool)

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore }  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth }       from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getAnalytics }  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyDsbQ3b_V7dnJnWxREQ8WRdd-JG71PxTOU",
  authDomain: "kdkmp-f5e2c.firebaseapp.com",
  projectId: "kdkmp-f5e2c",
  storageBucket: "kdkmp-f5e2c.firebasestorage.app",
  messagingSenderId: "179996552043",
  appId: "1:179996552043:web:ce8f85b2e685c929b07a2e",
  measurementId: "G-RF29CM6XJ3"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db   = getFirestore(app);
export const auth = getAuth(app);

// Analytics hanya aktif jika didukung browser (opsional)
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.warn("Analytics tidak dapat diaktifkan:", e.message);
}
export { analytics };
