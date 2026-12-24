'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { passwordStrength } from '@/lib/password'
import ErrorBox from '@/components/ErrorBox'
import MokiLogo from '@/components/MokiLogo'

type State = 'checking' | 'ready' | 'invalid' | 'done'

/** Llega aquí desde el enlace del correo de «¿Olvidaste tu contraseña?» */
export default function ResetPage() {
  const router = useRouter()
  const [state, setState] = useState<State>('checking')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let settled = false
    const ready = () => { settled = true; setState('ready') }

    // El enlace puede traer la sesión en el #hash (lo lee el cliente solo), un ?code= o un ?token_hash=
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) ready()
    })
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code'), tokenHash = params.get('token_hash')
    ;(async () => {
      if (tokenHash) await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
      else if (code) await supabase.auth.exchangeCodeForSession(code)
      const { data } = await supabase.auth.getSession()
      if (data.session) ready()
    })()
    const timer = setTimeout(() => { if (!settled) setState('invalid') }, 5000)
    return () => { subscription.unsubscribe(); clearTimeout(timer) }
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return }
    if (password !== confirm) { setError('Las contraseñas no coinciden.'); return }
    setSaving(true); setError('')
    const { error: updError } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (updError) {
      setError(/different|same/i.test(updError.message)
        ? 'Usa una contraseña distinta a la anterior.'
        : 'No se pudo cambiar la contraseña. Pide un enlace nuevo e intenta otra vez.')
      return
    }
    setState('done')
    setTimeout(() => router.replace('/dashboard'), 1800)
  }

  const strength = passwordStrength(password)
  const shell: React.CSSProperties = { minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: '40px 24px 32px' }

  if (state === 'checking') return (
    <main style={{ ...shell, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <MokiLogo size={28} />
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>Verificando el enlace…</div>
    </main>
  )

  if (state === 'invalid') return (
    <main style={shell}>
      <div style={{ marginTop: 64 }}>
        <h1 style={{ fontWeight: 800, fontSize: 34, lineHeight: 1.08, letterSpacing: '-1.4px' }}>Este enlace<br />ya no sirve</h1>
        <p style={{ marginTop: 10, fontSize: 15, lineHeight: 1.45, color: 'var(--muted)' }}>
          Puede que haya expirado o que ya lo hayas usado. Pide uno nuevo desde «¿La olvidaste?» al iniciar sesión.
        </p>
      </div>
      <Link href="/auth" className="moki-btn" style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Ir a iniciar sesión</Link>
    </main>
  )

  if (state === 'done') return (
    <main style={{ ...shell, alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center' }}>
      <span style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--text)', color: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
      </span>
      <h1 style={{ fontWeight: 800, fontSize: 26, letterSpacing: '-1px' }}>Contraseña actualizada</h1>
      <p style={{ fontSize: 15, color: 'var(--muted)' }}>Te llevamos a tu cuenta…</p>
    </main>
  )

  return (
    <main style={shell}>
      <div style={{ marginTop: 64 }}>
        <h1 style={{ fontWeight: 800, fontSize: 34, lineHeight: 1.08, letterSpacing: '-1.4px' }}>Crea una<br />contraseña nueva</h1>
        <p style={{ marginTop: 10, fontSize: 15, color: 'var(--muted)' }}>La usarás la próxima vez que entres.</p>
      </div>

      <form onSubmit={submit} style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="new-pass" className="moki-label">Contraseña nueva</label>
            <div style={{ position: 'relative' }}>
              <input id="new-pass" type={showPass ? 'text' : 'password'} placeholder="Mínimo 6 caracteres" value={password} autoFocus
                autoComplete="new-password" onChange={e => setPassword(e.target.value)} required minLength={6} className="moki-input" style={{ paddingRight: 52 }} />
              <button type="button" onClick={() => setShowPass(v => !v)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                style={{ position: 'absolute', right: 4, top: 4, width: 44, height: 44, border: 'none', background: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {showPass
                    ? <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8M6.2 6.3C3.9 7.9 2.5 12 2.5 12s3.5 7 9.5 7a9.6 9.6 0 0 0 4.3-1" />
                    : <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />}
                </svg>
              </button>
            </div>
            {password.length > 0 && (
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="confirm-pass" className="moki-label">Repite la contraseña</label>
            <input id="confirm-pass" type={showPass ? 'text' : 'password'} value={confirm} autoComplete="new-password"
              onChange={e => setConfirm(e.target.value)} required className="moki-input" />
          </div>
          {error && <ErrorBox text={error} />}
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 28 }}>
          <button type="submit" disabled={saving} className="moki-btn" style={{ width: '100%' }}>{saving ? 'Guardando…' : 'Guardar contraseña'}</button>
        </div>
      </form>
    </main>
  )
}
