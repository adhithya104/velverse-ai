import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Auth.css'

export default function Login() {
  const [params]        = useSearchParams()
  const [tab, setTab]   = useState(params.get('tab') === 'signup' ? 'signup' : 'login')
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' })
  const [error, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const { login, register, loginWithGoogle, loginWithGithub, isFirebaseMode } = useAuth()
  const navigate = useNavigate()

  const field  = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const goTab  = t => { setTab(t); setErr('') }

  const done = res => {
    if (res.success) { navigate('/dashboard'); return }
    const m = res.error || ''
    if (m.includes('user-not-found') || m.includes('wrong-password') || m.includes('invalid-credential'))
      setErr('Incorrect email or password.')
    else if (m.includes('email-already-in-use'))
      setErr('An account with this email already exists.')
    else if (m.includes('weak-password'))
      setErr('Password must be at least 6 characters.')
    else if (m.includes('popup-closed'))
      setErr('Popup was closed — please try again.')
    else
      setErr(m || 'Something went wrong. Please try again.')
  }

  const doLogin  = async e => {
    e.preventDefault(); setErr('')
    if (!form.email || !form.password) return setErr('Please fill in all fields.')
    setBusy(true); done(await login(form.email, form.password)); setBusy(false)
  }
  const doSignup = async e => {
    e.preventDefault(); setErr('')
    if (!form.name || !form.email || !form.password || !form.confirm) return setErr('Please fill in all fields.')
    if (form.password !== form.confirm) return setErr('Passwords do not match.')
    if (form.password.length < 6)       return setErr('Password must be at least 6 characters.')
    setBusy(true); done(await register(form.name, form.email, form.password)); setBusy(false)
  }
  const doGoogle = async () => { setBusy(true); setErr(''); done(await loginWithGoogle()); setBusy(false) }
  const doGithub = async () => { setBusy(true); setErr(''); done(await loginWithGithub()); setBusy(false) }

  return (
    <div className="auth-page">
      {/* Ambient glow */}
      <div className="auth-bg-glow" />

      <div className="auth-card">

        {/* ── Brand ── */}
        <Link to="/" className="auth-logo">
          <div className="auth-logo-mark">
            <i className="fas fa-robot" />
          </div>
          VELVERSE AI
        </Link>

        {/* ── Headline ── */}
        <div style={{ marginBottom: '1.6rem' }}>
          <h1 style={{ fontSize:'1.32rem', fontWeight:800, color:'var(--white)',
                       marginBottom:'0.28rem', letterSpacing:'-0.03em' }}>
            {tab === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p style={{ fontSize:'0.84rem', color:'var(--muted2)', lineHeight:1.5 }}>
            {tab === 'login'
              ? 'Sign in to access your AI squads and dashboard.'
              : 'Get started free — no credit card required.'}
          </p>
        </div>

        {/* ── Demo notice ── */}
        {!isFirebaseMode && (
          <div className="auth-notice">
            <i className="fas fa-circle-info" />
            <span>
              Demo mode active. Add your Firebase config in{' '}
              <code>src/firebase.js</code> to enable real authentication.
            </span>
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <div className="auth-error">
            <i className="fas fa-circle-exclamation" />
            {error}
          </div>
        )}

        {/* ── OAuth ── */}
        <div className="social-row">
          <button className="social-btn-big" onClick={doGoogle} disabled={busy}>
            <svg width="15" height="15" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>
          <button className="social-btn-big github-btn" onClick={doGithub} disabled={busy}>
            <i className="fab fa-github" style={{ fontSize:'1rem' }} />
            GitHub
          </button>
        </div>

        <div className="auth-or"><span>or continue with email</span></div>

        {/* ── Tabs ── */}
        <div className="auth-tabs">
          <button className={`auth-tab${tab==='login'  ? ' active' : ''}`} onClick={() => goTab('login')}>Sign In</button>
          <button className={`auth-tab${tab==='signup' ? ' active' : ''}`} onClick={() => goTab('signup')}>Create Account</button>
        </div>

        {/* ══ LOGIN FORM ══ */}
        {tab === 'login' && (
          <form className="auth-form" onSubmit={doLogin} noValidate>
            <div className="auth-field">
              <label className="form-label">Email address</label>
              <input name="email" type="email" className="form-input"
                placeholder="you@example.com"
                value={form.email} onChange={field}
                autoComplete="email" />
            </div>

            <div className="auth-field">
              <label className="form-label">Password</label>
              <input name="password" type="password" className="form-input"
                placeholder="••••••••"
                value={form.password} onChange={field}
                autoComplete="current-password" />
            </div>

            <div className="auth-forgot">
              <a href="#">Forgot password?</a>
            </div>

            <button type="submit" className="btn-primary auth-submit" disabled={busy}>
              {busy
                ? <><i className="fas fa-circle-notch fa-spin" /> &nbsp;Signing in…</>
                : <><i className="fas fa-arrow-right-to-bracket" /> &nbsp;Sign In</>}
            </button>

            <p className="auth-terms">
              Don't have an account?&nbsp;
              <a href="#" onClick={e => { e.preventDefault(); goTab('signup') }}>
                Create one free →
              </a>
            </p>
          </form>
        )}

        {/* ══ SIGN UP FORM ══ */}
        {tab === 'signup' && (
          <form className="auth-form" onSubmit={doSignup} noValidate>
            <div className="auth-field">
              <label className="form-label">Full name</label>
              <input name="name" type="text" className="form-input"
                placeholder="Your full name"
                value={form.name} onChange={field}
                autoComplete="name" />
            </div>

            <div className="auth-field">
              <label className="form-label">Email address</label>
              <input name="email" type="email" className="form-input"
                placeholder="you@example.com"
                value={form.email} onChange={field}
                autoComplete="email" />
            </div>

            <div className="auth-row">
              <div>
                <label className="form-label">Password</label>
                <input name="password" type="password" className="form-input"
                  placeholder="Min 6 chars"
                  value={form.password} onChange={field}
                  autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">Confirm password</label>
                <input name="confirm" type="password" className="form-input"
                  placeholder="Repeat"
                  value={form.confirm} onChange={field}
                  autoComplete="new-password" />
              </div>
            </div>

            <button type="submit" className="btn-primary auth-submit" disabled={busy}>
              {busy
                ? <><i className="fas fa-circle-notch fa-spin" /> &nbsp;Creating account…</>
                : <><i className="fas fa-user-plus" /> &nbsp;Create Free Account</>}
            </button>

            <p className="auth-terms">
              By signing up you agree to our&nbsp;
              <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
            </p>
          </form>
        )}

      </div>
    </div>
  )
}
