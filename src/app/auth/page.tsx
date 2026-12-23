'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const router = useRouter()

  // /auth?mode=register abre directo el registro (botón "Empezar gratis" de la Bienvenida)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'register') setMode('register')
  }, [])

  function switchMode() {
    const next = mode === 'login' ? 'register' : 'login'
    setMode(next); setError('')
    window.history.replaceState(null, '', next === 'register' ? '/auth?mode=register' : '/auth')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (mode === 'register') {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password })
      if (signUpError) { setError(signUpError.message); setLoading(false); return }
      if (data.user) {
        await supabase.from('profiles').insert({ id: data.user.id, name, email })
        const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase()
        await supabase.from('couples').insert({ user_a: data.user.id, invite_code: inviteCode })
        router.refresh()
        router.push('/dashboard')
      }
    } else {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) { setError('Email o contraseña incorrectos'); setLoading(false); return }
      if (data.session) {
        router.refresh()
        router.push('/dashboard')
      }
    }
    setLoading(false)
  }

  const isLogin = mode === 'login'
  const strength = passwordStrength(password)

  return (
    <main style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: '40px 24px 32px' }}>
      <Link href="/" aria-label="Volver" style={{ width: 44, height: 44, marginLeft: -10, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, color: 'var(--text)' }}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
      </Link>

      <div style={{ marginTop: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 34, lineHeight: 1.08, letterSpacing: '-1.4px' }}>
          {isLogin ? <>Bienvenido<br />de vuelta</> : 'Crea tu cuenta'}
        </h1>
        <p style={{ marginTop: 10, fontSize: 15, color: 'var(--muted)' }}>
          {isLogin ? 'Entra para seguir registrando tus gastos.' : 'Toma menos de un minuto. Es gratis.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {!isLogin && (
            <div style={fieldStyle}>
              <label htmlFor="name" className="moki-label">Nombre</label>
              <input id="name" type="text" placeholder="¿Cómo te llamas?" value={name} autoComplete="given-name"
                onChange={e => setName(e.target.value)} required className="moki-input" />
            </div>
          )}
          <div style={fieldStyle}>
            <label htmlFor="email" className="moki-label">Email</label>
            <input id="email" type="email" placeholder="tu@email.com" value={email} autoComplete="email" inputMode="email"
              onChange={e => setEmail(e.target.value)} required className="moki-input" />
          </div>
          <div style={fieldStyle}>
            <label htmlFor="password" className="moki-label">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <input id="password" type={showPass ? 'text' : 'password'} placeholder="Mínimo 6 caracteres" value={password}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                onChange={e => setPassword(e.target.value)} required minLength={6} className="moki-input" style={{ paddingRight: 52 }} />
              <button type="button" onClick={() => setShowPass(v => !v)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                style={{ position: 'absolute', right: 4, top: 4, width: 44, height: 44, border: 'none', background: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {showPass
                    ? <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8M6.2 6.3C3.9 7.9 2.5 12 2.5 12s3.5 7 9.5 7a9.6 9.6 0 0 0 4.3-1" />
                    : <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />}
                </svg>
              </button>
            </div>
            {!isLogin && password.length > 0 && (
              <>
                <div aria-hidden="true" style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                  {[1, 2, 3].map(n => (
                    <span key={n} style={{ flex: 1, height: 4, borderRadius: 2, background: n <= strength.level ? strength.color : 'var(--border)', transition: 'background 0.2s' }} />
                  ))}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>Seguridad: {strength.label}</div>
              </>
            )}
          </div>

          {error && (
            <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'rgba(200,71,47,0.1)', border: '1px solid rgba(200,71,47,0.25)', color: 'var(--red)', fontSize: 14 }}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" style={{ flexShrink: 0 }}><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16h.01" /></svg>
              {error}
            </div>
          )}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <button type="submit" disabled={loading} className="moki-btn">
            {loading ? (isLogin ? 'Entrando…' : 'Creando tu cuenta…') : isLogin ? 'Entrar' : 'Crear cuenta'}
          </button>
          <div style={{ textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>
            {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button type="button" onClick={switchMode} className="moki-link">{isLogin ? 'Regístrate' : 'Inicia sesión'}</button>
          </div>
        </div>
      </form>
    </main>
  )
}

const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8 }

function passwordStrength(p: string): { level: number; label: string; color: string } {
  let score = 0
  if (p.length >= 8) score++
  if (/[a-zA-Z]/.test(p) && /\d/.test(p)) score++
  if (p.length >= 12 || /[^a-zA-Z0-9]/.test(p)) score++
  if (score <= 1) return { level: 1, label: 'baja', color: 'var(--red)' }
  if (score === 2) return { level: 2, label: 'media', color: 'var(--text)' }
  return { level: 3, label: 'alta', color: 'var(--green)' }
}
