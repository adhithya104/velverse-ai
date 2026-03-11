// ═══════════════════════════════════════════════════
// Firebase Configuration — Velverse AI
// ─────────────────────────────────────────────────
// HOW TO ACTIVATE:
// 1. Go to https://console.firebase.google.com
// 2. Create a project (or use existing)
// 3. Project Settings → Your Apps → Add Web App
// 4. Copy the firebaseConfig object and paste below
// 5. Enable Authentication:
//    Firebase Console → Authentication → Sign-in method
//    Enable: Email/Password, Google, GitHub
// 6. Enable Firestore:
//    Firebase Console → Firestore Database → Create database
// ═══════════════════════════════════════════════════

export const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID",
  measurementId:     "YOUR_MEASUREMENT_ID",
}

// ── Firestore collections ──────────────────────────
export const COLLECTIONS = {
  USERS:        'users',
  TASKS:        'tasks',
  TRANSACTIONS: 'transactions',
  SQUADS:       'squads',
}

// ── Check if Firebase is configured ──────────────
export const isFirebaseConfigured = () =>
  firebaseConfig.apiKey !== 'YOUR_API_KEY' &&
  firebaseConfig.projectId !== 'YOUR_PROJECT_ID'

// ── Singleton instances ───────────────────────────
let _app = null, _auth = null, _db = null

export async function initFirebase() {
  if (!isFirebaseConfigured()) {
    console.warn('[Velverse] Firebase not configured — running in mock/localStorage mode.')
    return null
  }
  if (_app) return { app: _app, auth: _auth, db: _db }

  try {
    const { initializeApp }     = await import('firebase/app')
    const { getAuth }           = await import('firebase/auth')
    const { getFirestore }      = await import('firebase/firestore')
    _app  = initializeApp(firebaseConfig)
    _auth = getAuth(_app)
    _db   = getFirestore(_app)
    console.info('[Velverse] Firebase initialised ✓')
    return { app: _app, auth: _auth, db: _db }
  } catch (e) {
    console.error('[Velverse] Firebase init failed:', e)
    return null
  }
}

export const getFirebaseAuth = () => _auth
export const getFirebaseDb   = () => _db
