import { useCallback, useEffect, useState } from 'react'
import AuthPage from './AuthPage'
import MainTourApp from './App'

type AuthUser = { id: number; username: string; createdAt: string }

export default function AuthRoot() {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined)
  const [path, setPath] = useState(window.location.pathname)
  const [serviceError, setServiceError] = useState('')
  const [notice, setNotice] = useState('')

  const navigate = useCallback((nextPath: '/login' | '/register' | '/') => {
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath)
    setPath(nextPath)
  }, [])

  const requestSession = useCallback(async () => {
    const response = await fetch('/api/auth/session', { credentials: 'same-origin' })
    if (!response.ok) throw new Error('Session check failed')
    return await response.json() as { user: AuthUser | null }
  }, [])

  const refreshSession = useCallback(async () => {
    try {
      const result = await requestSession()
      setServiceError('')
      setUser(result.user)
      if (result.user && window.location.pathname !== '/') navigate('/')
      if (!result.user && window.location.pathname !== '/register') navigate('/login')
    } catch {
      setUser(null)
      setServiceError('Unable to connect to the local authentication service. Restart TOURRANK and try again.')
    }
  }, [navigate, requestSession])

  useEffect(() => {
    let active = true
    void requestSession()
      .then((result) => {
        if (!active) return
        setServiceError('')
        setUser(result.user)
        if (result.user && window.location.pathname !== '/') navigate('/')
        if (!result.user && window.location.pathname !== '/register') navigate('/login')
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setServiceError('Unable to connect to the local authentication service. Restart TOURRANK and try again.')
      })
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => {
      active = false
      window.removeEventListener('popstate', handlePopState)
    }
  }, [navigate, requestSession])

  const login = useCallback(() => {
    setNotice('')
    void refreshSession()
  }, [refreshSession])

  const logout = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: '{}',
      })
      if (!response.ok) throw new Error('Logout failed')
      setUser(null)
      navigate('/login')
    } catch {
      setServiceError('Could not end the session. Please try again.')
    }
  }, [navigate])

  if (user === undefined) {
    return <main className="auth-screen"><p className="auth-loading" role="status">Preparing your journey…</p></main>
  }

  if (user) return <MainTourApp onLogout={() => void logout()} />

  const registering = path === '/register'
  return (
    <AuthPage
      mode={registering ? 'register' : 'login'}
      onNavigate={(nextPath) => {
        setNotice('')
        navigate(nextPath)
      }}
      onAuthenticated={login}
      onRetry={() => void refreshSession()}
      onRegistered={() => {
        setNotice('Registration successful! You can now log in.')
        navigate('/login')
      }}
      notice={registering ? '' : notice}
      serviceError={serviceError}
    />
  )
}
