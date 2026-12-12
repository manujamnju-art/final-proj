import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './AuthPage.css'

type AuthPageProps = {
  mode: 'login' | 'register'
  onNavigate: (path: '/login' | '/register') => void
  onAuthenticated: () => void
  onRetry: () => void
  onRegistered: () => void
  notice?: string
  serviceError?: string
}

type PasswordFieldProps = {
  id: string
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  autoComplete: 'current-password' | 'new-password'
}

function PasswordField({ id, label, placeholder, value, onChange, autoComplete }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="auth-field" htmlFor={id}>
      <span>{label}</span>
      <span className="auth-password-wrap">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />
        <button
          className="auth-password-toggle"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  )
}

export default function AuthPage({
  mode,
  onNavigate,
  onAuthenticated,
  onRetry,
  onRegistered,
  notice = '',
  serviceError = '',
}: AuthPageProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const registering = mode === 'register'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!username.trim() || !password || (registering && !confirmPassword)) {
      setError('Please complete all required fields.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/auth/${registering ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password, ...(registering ? { confirmPassword } : {}) }),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) {
        setError(result.error || 'Authentication could not be completed. Please try again.')
        return
      }

      if (registering) {
        setSuccess('Registration successful! You can now log in.')
        window.setTimeout(onRegistered, 900)
      } else {
        onAuthenticated()
      }
    } catch {
      setError('Unable to connect to TOURRANK. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="auth-heading">
        <header className="auth-brand">
          <div className="auth-mark" aria-hidden="true">TR</div>
          <div className="auth-wordmark">TOURRANK</div>
          <p>Discover More. Explore Further.</p>
        </header>

        <div className="auth-heading-block">
          <span className="auth-eyebrow">{registering ? 'BEGIN YOUR JOURNEY' : 'WELCOME BACK'}</span>
          <h1 id="auth-heading">{registering ? 'Create your account' : 'Sign in to TOURRANK'}</h1>
          <p>{registering ? 'Save places and plan your next discovery.' : 'Your next discovery is just around the corner.'}</p>
        </div>

        <form className="auth-form" onSubmit={(event) => void submit(event)} noValidate>
          <label className="auth-field" htmlFor="auth-username">
            <span>Username</span>
            <input
              id="auth-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder={registering ? 'Choose a username' : 'Enter your username'}
              autoComplete="username"
              maxLength={32}
              required
            />
          </label>
          <PasswordField
            id="auth-password"
            label={registering ? 'Set Password' : 'Password'}
            placeholder={registering ? 'Create a password' : 'Enter your password'}
            value={password}
            onChange={setPassword}
            autoComplete={registering ? 'new-password' : 'current-password'}
          />
          {registering && (
            <PasswordField
              id="auth-confirm-password"
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
            />
          )}

          {(success || notice) && <p className="auth-message auth-success" role="status">{success || notice}</p>}
          {(error || serviceError) && (
            <p className="auth-message auth-error" role="alert">{error || serviceError}</p>
          )}
          {serviceError && (
            <button className="auth-retry" type="button" onClick={onRetry}>Try again</button>
          )}

          <button className="auth-submit" type="submit" disabled={loading || Boolean(serviceError)}>
            {loading ? (registering ? 'Creating account…' : 'Signing in…') : (registering ? 'Register' : 'Login')}
          </button>
        </form>

        <footer className="auth-footer">
          {registering ? (
            <>Already have an account?{' '}
              <button type="button" onClick={() => onNavigate('/login')}>Login here</button>
            </>
          ) : (
            <>New to TOURRANK?{' '}
              <button type="button" onClick={() => onNavigate('/register')}>Register new users here</button>
            </>
          )}
        </footer>
      </section>
      <p className="auth-caption">Thoughtful journeys, rooted in discovery.</p>
    </main>
  )
}
