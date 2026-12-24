'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { passwordStrength } from '@/lib/password'
import ErrorBox from '@/components/ErrorBox'

type Mode = 'login' | 'register' | 'forgot'

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const router = useRouter()

  // /auth?mode=register abre directo el registro (botón "Empezar gratis" de la Bienvenida)
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get('mode')
    if (m === 'register' || m === 'forgot') setMode(m)
  }, [])

  function goMode(next: Mode) {
    setMode(next); setError(''); setSent(false)
    window.history.replaceState(null, '', next === 'register' ? '/auth?mode=register' : '/auth')
  }
  const switchMode = () => goMode(mode === 'register' ? 'login' : 'register')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (mode === 'forgot') {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/reset`,
      })
      setLoading(false)
      if (resetError) {
        setError(/rate|seconds|too many/i.test(resetError.message)
          ? 'Ya te enviamos un enlace hace poco. Espera un minuto e intenta de nuevo.'
          : 'No se pudo enviar el enlace. Intenta de nuevo.')
        return
      }
      setSent(true)
      return
    }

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
  const isForgot = mode === 'forgot'
  const strength = passwordStrength(password)

  if (isForgot) return (
    <main style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: '40px 24px 32px' }}>
      <button type="button" onClick={() => goMode('login')} aria-label="Volver a iniciar sesión"
        style={{ width: 44, height: 44, marginLeft: -10, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, color: 'var(--text)', border: 'none', background: 'none', cursor: 'pointer' }}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
      </button>

      <div style={{ marginTop: 24 }}>
        <h1 style={{ fontWeight: 800, fontSize: 34, lineHeight: 1.08, letterSpacing: '-1.4px' }}>
          {sent ? <>Revisa tu<br />correo</> : <>¿Olvidaste tu<br />contraseña?</>}
        </h1>
        <p style={{ marginTop: 10, fontSize: 15, lineHeight: 1.45, color: 'var(--muted)' }}>
          {sent
            ? <>Si hay una cuenta con <strong style={{ color: 'var(--text)' }}>{email.trim()}</strong>, te llegará un enlace para crear una contraseña nueva. Puede tardar unos minutos; revisa también la carpeta de spam.</>
            : 'Escribe tu email y te mandamos un enlace para crear una nueva.'}
        </p>
      </div>

      {sent ? (
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <button type="button" onClick={() => goMode('login')} className="moki-btn">Volver a iniciar sesión</button>
          <div style={{ textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>
            ¿No llegó?&nbsp;<button type="button" onClick={() => setSent(false)} className="moki-link">Enviar de nuevo</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={fieldStyle}>
              <label htmlFor="email" className="moki-label">Email</label>
              <input id="email" type="email" placeholder="tu@email.com" value={email} autoComplete="email" inputMode="email" autoFocus
                onChange={e => setEmail(e.target.value)} required className="moki-input" />
            </div>
            {error && <ErrorBox text={error} />}
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 28 }}>
            <button type="submit" disabled={loading} className="moki-btn" style={{ width: '100%' }}>{loading ? 'Enviando…' : 'Enviarme el enlace'}</button>
          </div>
        </form>
      )}
    </main>
  )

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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <label htmlFor="password" className="moki-label">Contraseña</label>
              {isLogin && <button type="button" onClick={() => goMode('forgot')} className="moki-link" style={{ fontSize: 13 }}>¿La olvidaste?</button>}
            </div>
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

          {error && <ErrorBox text={error} />}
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
