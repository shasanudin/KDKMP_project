// ============================================================
// firebase-config.js
// Konfigurasi Firebase KDKMP — Proyek: kdkmp-f5e2c
// Digunakan oleh: login.html, katalog.html,
//                 dashboard-admin.html, dashboard-manajer.html
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js";

// ============================================================
// 1. KONFIGURASI FIREBASE
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyDsbQ3b_V7dnJnWxREQ8WRdd-JG71PxTOU",
  authDomain: "kdkmp-f5e2c.firebaseapp.com",
  projectId: "kdkmp-f5e2c",
  storageBucket: "kdkmp-f5e2c.firebasestorage.app",
  messagingSenderId: "179996552043",
  appId: "1:179996552043:web:ce8f85b2e685c929b07a2e",
  measurementId: "G-RF29CM6XJ3"
};

// ============================================================
// 2. INISIALISASI
// ============================================================
export const app  = initializeApp(firebaseConfig);
export const db   = getFirestore(app);
export const auth = getAuth(app);

let analytics = null;
try { analytics = getAnalytics(app); } catch (e) { console.warn("Analytics:", e.message); }
export { analytics };

// ============================================================
// 3. PEMETAAN UID → ROLE (sumber kebenaran utama)
// ============================================================
// Dua akun inti yang role-nya dipastikan lewat UID, bukan Firestore.
// Ini mencegah masalah "role belum dibuat di Firestore" saat login.
export const UID_ROLE_MAP = {
  "0Rcrzxm05dND7c3VmLMoNM9cLZC2": "admin",    // admin@kdkmp.id
  "BSVJ8dKUi0M7r4hVOuQyud1KJL33": "manajer"   // manajer@kdkmp.id
};

// ============================================================
// 4. HELPER: AMBIL PROFIL USER
// ============================================================
/**
 * Ambil profil user dari users/{uid}.
 * - Dokumen ada       → kembalikan data (role dipastikan string).
 * - Dokumen tidak ada → buat default role "anggota".
 * - Gagal baca (rules)→ kembalikan profil minimal dari Auth.
 * TIDAK PERNAH throw agar login tidak macet.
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
      return {
        uid: user.uid,
        email: user.email,
        ...data,
        role: data.role || "anggota"
      };
    }

    // Dokumen belum ada → buat default "anggota"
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

// ============================================================
// 5. HELPER: TENTUKAN ROLE FINAL
// ============================================================
/**
 * Tentukan role efektif user:
 * 1. Cek UID_ROLE_MAP → prioritas utama (admin & manajer inti).
 * 2. Fallback: baca users/{uid} di Firestore.
 * 3. Fallback terakhir: "anggota".
 */
export async function resolveRole(user) {
  if (!user) return null;

  // Prioritas: UID map
  if (UID_ROLE_MAP[user.uid]) {
    return UID_ROLE_MAP[user.uid];
  }

  // Fallback: Firestore
  try {
    const profil = await getUserProfile(user);
    return profil.role || "anggota";
  } catch (e) {
    console.warn("[resolveRole] fallback ke anggota:", e.message);
    return "anggota";
  }
}

// ============================================================
// 6. HELPER: REDIRECT BERDASARKAN ROLE
// ============================================================
/**
 * Arahkan user ke halaman sesuai role.
 * Return true jika redirect dilakukan, false jika tidak (anggota).
 */
export function redirectByRole(role) {
  if (role === "admin") {
    window.location.replace("dashboard-admin.html");
    return true;
  }
  if (role === "manajer") {
    window.location.replace("dashboard-manajer.html");
    return true;
  }
  return false; // anggota → tidak redirect paksa
}

// ============================================================
// 7. HELPER: GUARD HALAMAN DASHBOARD
// ============================================================
/**
 * Guard generik untuk halaman dashboard.
 * @param {Object} options
 * @param {string[]} options.allowRoles - role yang diizinkan (mis. ["admin"])
 * @param {HTMLElement} options.loadingEl - elemen loading
 * @param {HTMLElement} options.contentEl - elemen konten (ditampilkan jika lolos)
 * @param {Function} options.onAuthorized - callback(user, role) setelah lolos
 * @param {Function} options.onDenied     - callback(role) saat ditolak
 */
export function guardDashboard({ allowRoles, loadingEl, contentEl, onAuthorized, onDenied }) {
  return new Promise((resolve) => {
    import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js")
      .then(({ onAuthStateChanged }) => {
        onAuthStateChanged(auth, async (user) => {
          if (!user) {
            loadingEl.innerHTML =
              "Anda belum login. <a href='login.html' style='color:#c62828;font-weight:700'>Login di sini</a>";
            return resolve({ user: null, role: null });
          }

          const role = await resolveRole(user);
          console.log("[guardDashboard] uid:", user.uid, "email:", user.email, "role:", role);

          if (allowRoles.includes(role)) {
            loadingEl.style.display = "none";
            if (contentEl) contentEl.style.display = "block";
            if (onAuthorized) await onAuthorized(user, role);
            resolve({ user, role });
          } else {
            loadingEl.innerHTML = `Akses ditolak. Role Anda: <b style="color:#c62828">${role}</b>.<br><br>
              <a href='index.html' style='color:#c62828;font-weight:700'>Beranda</a> |
              <a href='login.html' style='color:#c62828;font-weight:700'>Login ulang</a>`;
            if (onDenied) onDenied(role);
            resolve({ user, role });
          }
        });
      });
  });
}
