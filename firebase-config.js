// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js";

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

/**
 * Ambil profil user dari users/{uid}.
 * PENTING: tidak pernah throw. Jika gagal baca → fallback role "anggota".
 */
export async function getUserProfile(user) {
  if (!user) return null;
  const fallback = {
    uid: user.uid,
    email: user.email || "",
    nama: user.displayName || (user.email ? user.email.split("@")[0] : "Pengguna"),
    role: "anggota"
  };
  try {
    const ref  = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return { uid: user.uid, email: user.email, ...data, role: data.role || "anggota" };
    }
    // Dokumen belum ada → buat default anggota
    const profil = {
      email: fallback.email,
      nama: fallback.nama,
      role: "anggota",
      createdAt: new Date().toISOString()
    };
    await setDoc(ref, profil);
    return { uid: user.uid, ...profil };
  } catch (err) {
    console.warn("getUserProfile gagal baca Firestore:", err.code, err.message);
    return fallback;
  }
}

/**
 * Redirect HANYA jika role admin/manajer.
 * Return true jika redirect dilakukan.
 */
export function redirectByRole(role) {
  if (role === "admin")   { window.location.replace("dashboard-admin.html");   return true; }
  if (role === "manajer") { window.location.replace("dashboard-manajer.html"); return true; }
  return false;
}
