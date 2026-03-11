// ═══════════════════════════════════════════════════════════════
// AuthContext — Velverse AI
//
// MODE DETECTION:
//  • If Firebase is configured → real Firebase Auth + Firestore
//  • If not configured         → localStorage mock (dev/demo mode)
//
// Flowise API endpoints (Fix 5):
//  Replace REPLACE_* values with your actual Flowise prediction IDs
// ═══════════════════════════════════════════════════════════════

import { createContext, useContext, useState, useEffect } from 'react'
import { initFirebase, isFirebaseConfigured, COLLECTIONS } from '../firebase'

// ── Flowise endpoints per squad ──────────────────────────────
export const FLOWISE_ENDPOINTS = {
  software:  'https://cloud.flowiseai.com/api/v1/prediction/009c3c44-c388-4734-bf25-3fe82655778c',
  web:       'https://cloud.flowiseai.com/api/v1/prediction/REPLACE_WEB_DEV_ENDPOINT',
  uiux:      'https://cloud.flowiseai.com/api/v1/prediction/REPLACE_UIUX_ENDPOINT',
  marketing: 'https://cloud.flowiseai.com/api/v1/prediction/REPLACE_MARKETING_ENDPOINT',
  data:      'https://cloud.flowiseai.com/api/v1/prediction/REPLACE_DATA_ANALYSIS_ENDPOINT',
}

const AuthContext = createContext(null)

// ── Firestore helpers ─────────────────────────────────────────
async function saveUserToFirestore(db, uid, data) {
  try {
    const { doc, setDoc, serverTimestamp } = await import('firebase/firestore')
    await setDoc(doc(db, COLLECTIONS.USERS, uid), {
      ...data, updatedAt: serverTimestamp(),
    }, { merge: true })
  } catch (e) {
    console.warn('[Velverse] Firestore write failed:', e.message)
  }
}

async function getUserFromFirestore(db, uid) {
  try {
    const { doc, getDoc } = await import('firebase/firestore')
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid))
    return snap.exists() ? snap.data() : null
  } catch (e) {
    console.warn('[Velverse] Firestore read failed:', e.message)
    return null
  }
}

// ── Provider ─────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [fbReady, setFbReady] = useState(false)

  // Initialise Firebase (or fall back to localStorage mock)
  useEffect(() => {
    let unsubscribe = () => {}

    initFirebase().then(async (fb) => {
      if (fb && fb.auth) {
        setFbReady(true)
        // Real Firebase auth state listener
        const { onAuthStateChanged } = await import('firebase/auth')
        unsubscribe = onAuthStateChanged(fb.auth, async (firebaseUser) => {
          if (firebaseUser) {
            // Fetch extended profile from Firestore
            let profile = null
            if (fb.db) profile = await getUserFromFirestore(fb.db, firebaseUser.uid)
            setUser({
              uid:    firebaseUser.uid,
              name:   profile?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email:  firebaseUser.email,
              plan:   profile?.plan || 'Starter',
              photo:  firebaseUser.photoURL || null,
              provider: firebaseUser.providerData[0]?.providerId || 'email',
            })
          } else {
            setUser(null)
          }
          setLoading(false)
        })
      } else {
        // Mock mode — restore from localStorage
        try {
          const stored = localStorage.getItem('vv_user')
          if (stored) setUser(JSON.parse(stored))
        } catch { localStorage.removeItem('vv_user') }
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  // ── Mock helpers (used when Firebase not configured) ─────────
  const mockSave = (userData) => {
    setUser(userData)
    localStorage.setItem('vv_user', JSON.stringify(userData))
  }

  // ── Login (email/password) ────────────────────────────────
  const login = async (email, password) => {
    if (fbReady) {
      try {
        const { getAuth, signInWithEmailAndPassword } = await import('firebase/auth')
        const cred = await signInWithEmailAndPassword(getAuth(), email, password)
        return { success: true, user: cred.user }
      } catch (e) {
        return { success: false, error: e.message }
      }
    }
    // Mock
    mockSave({ name: email.split('@')[0], email, plan:'Pro', token:'mock_'+Date.now() })
    return { success: true }
  }

  // ── Register (email/password) ─────────────────────────────
  const register = async (name, email, password) => {
    if (fbReady) {
      try {
        const { getAuth, createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth')
        const auth = getAuth()
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(cred.user, { displayName: name })
        // Save to Firestore
        const fb = await initFirebase()
        if (fb?.db) await saveUserToFirestore(fb.db, cred.user.uid, { name, email, plan:'Starter', createdAt: new Date().toISOString() })
        return { success: true, user: cred.user }
      } catch (e) {
        return { success: false, error: e.message }
      }
    }
    // Mock
    mockSave({ name, email, plan:'Starter', token:'mock_'+Date.now() })
    return { success: true }
  }

  // ── Google Sign-In ────────────────────────────────────────
  const loginWithGoogle = async () => {
    if (fbReady) {
      try {
        const { getAuth, GoogleAuthProvider, signInWithPopup } = await import('firebase/auth')
        const cred = await signInWithPopup(getAuth(), new GoogleAuthProvider())
        const fb = await initFirebase()
        if (fb?.db) await saveUserToFirestore(fb.db, cred.user.uid, {
          name: cred.user.displayName, email: cred.user.email, plan:'Starter',
        })
        return { success: true }
      } catch (e) {
        return { success: false, error: e.message }
      }
    }
    mockSave({ name:'Google User', email:'user@gmail.com', plan:'Pro', provider:'google', token:'google_'+Date.now() })
    return { success: true }
  }

  // ── GitHub Sign-In ────────────────────────────────────────
  const loginWithGithub = async () => {
    if (fbReady) {
      try {
        const { getAuth, GithubAuthProvider, signInWithPopup } = await import('firebase/auth')
        const cred = await signInWithPopup(getAuth(), new GithubAuthProvider())
        const fb = await initFirebase()
        if (fb?.db) await saveUserToFirestore(fb.db, cred.user.uid, {
          name: cred.user.displayName, email: cred.user.email, plan:'Starter',
        })
        return { success: true }
      } catch (e) {
        return { success: false, error: e.message }
      }
    }
    mockSave({ name:'GitHub User', email:'user@github.com', plan:'Pro', provider:'github', token:'github_'+Date.now() })
    return { success: true }
  }

  // ── Logout ────────────────────────────────────────────────
  const logout = async () => {
    if (fbReady) {
      try {
        const { getAuth, signOut } = await import('firebase/auth')
        await signOut(getAuth())
      } catch (e) { console.warn('[Velverse] Sign-out error:', e.message) }
    }
    setUser(null)
    localStorage.removeItem('vv_user')
  }

  // ── Update plan (in Firestore + local state) ──────────────
  const updatePlan = async (plan) => {
    if (!user) return
    const updated = { ...user, plan }
    setUser(updated)
    if (!fbReady) localStorage.setItem('vv_user', JSON.stringify(updated))
    else {
      const fb = await initFirebase()
      if (fb?.db && user.uid) await saveUserToFirestore(fb.db, user.uid, { plan })
    }
  }

  return (
    <AuthContext.Provider value={{
      user, loading, fbReady,
      isLoggedIn: !!user,
      isFirebaseMode: isFirebaseConfigured(),
      login, register, loginWithGoogle, loginWithGithub, logout, updatePlan,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
