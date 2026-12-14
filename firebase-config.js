// firebase-config.js
// Proyek Firebase: kdkmp-f5e2c
// Semua halaman (login, katalog, dashboard) mengimpor dari file ini.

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

export const app  = initializeApp(firebaseConfig);
export const db   = getFirestore(app);
export const auth = getAuth(app);

let analytics = null;
try { analytics = getAnalytics(app); } catch (e) { console.warn("Analytics:", e.message); }
export { analytics };

// ===== Helper: ambil profil user + role dari Firestore =====
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/**
 * Mengambil profil user dari koleksi `users/{uid}`.
 * Jika belum ada, otomatis dibuat dengan role "anggota".
 */
export async function getUserProfile(user) {
  if (!user) return null;
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return { uid: user.uid, email: user.email, ...snap.data() };
  }
  // Buat dokumen default
  const profil = {
    email: user.email || "",
    nama: user.displayName || user.email?.split("@")[0] || "Pengguna",
    role: "anggota",
    createdAt: new Date().toISOString()
  };
  await setDoc(ref, profil);
  return { uid: user.uid, ...profil };
}

/**
 * Redirect sesuai role setelah login.
 */
export function redirectByRole(role) {
  if (role === "admin")        window.location.href = "dashboard-admin.html";
  else if (role === "manajer") window.location.href = "dashboard-manajer.html";
  else                         window.location.href = "index.html";
}
