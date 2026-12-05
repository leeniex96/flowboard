import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import Button from './ui/Button'
import Icon from './ui/Icon'
import { TextInput } from './ui/Field'
import { usePageTitle } from '../lib/usePageTitle'
import './Auth.css'

/** Where confirmation / magic links should return to (the app, not the landing page). */
const APP_URL = `${window.location.origin}/app/`

type Mode = 'password' | 'magic' | 'signup'

const TABS: { id: Mode; label: string }[] = [
  { id: 'password', label: 'Password' },
  { id: 'magic', label: 'Magic link' },
  { id: 'signup', label: 'Sign up' },
]

const SUBMIT_LABEL: Record<Mode, string> = {
  password: 'Sign in',
  magic: 'Send magic link',
  signup: 'Sign up',
}

export default function Auth() {
  usePageTitle('Sign in')
  const [mode, setMode] = useState<Mode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    setIsError(false)
    if (mode === 'password') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      // Generic message: don't reveal whether the email has an account.
      if (error) {
        setIsError(true)
        setMessage(error.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : 'Invalid email or password.')
      }
    } else if (mode === 'magic') {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: APP_URL } })
      setIsError(error?.status === 429)
      setMessage(error?.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : 'If that email can sign in, a link is on its way. Check your inbox.')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: APP_URL } })
      if (error) {
        setIsError(true)
        setMessage(error.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : error.message)
      }
      else if (!data.session) setMessage('Check your email to confirm your account, then sign in.')
    }
    setBusy(false)
  }

  return (
    <main className="auth">
      <div className="auth__brand">
        <span className="auth__logo">
          <Icon name="logo" size={24} />
        </span>
        <h1 className="auth__title">FlowBoard</h1>
        <p className="auth__subtitle">Sign in to manage your boards</p>
      </div>

      <form className="auth__card" onSubmit={submit}>
        <div className="auth__tabs" role="group" aria-label="Sign-in method">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={mode === t.id}
              className={`auth__tab${mode === t.id ? ' auth__tab--active' : ''}`}
              onClick={() => {
                setMode(t.id)
                setMessage('')
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <TextInput id="auth-email" label="Email Address" type="email" placeholder="you@example.com" autoComplete={mode === 'magic' ? 'email' : 'username'} value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        {mode !== 'magic' && (
          <TextInput id="auth-password" label="Password" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === 'signup' ? 8 : undefined} hint={mode === 'signup' ? 'At least 8 characters.' : undefined} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
        )}
        <div role={isError ? 'alert' : 'status'}>
          {message && <p className={`auth__message${isError ? ' auth__message--error' : ''}`}>{isError && <strong>Error: </strong>}{message}</p>}
        </div>
        <Button type="submit" variant="primary" className="auth__submit" aria-disabled={busy}>
          {SUBMIT_LABEL[mode]}
        </Button>
      </form>
    </main>
  )
}
