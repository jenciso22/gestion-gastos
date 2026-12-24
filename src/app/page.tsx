'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import MokiLogo, { MokiIcon, MokiMark } from '@/components/MokiLogo'

const icon = (d: string) => (
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

const BENEFITS = [
  { d: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', text: 'Escribe como hablas: «800 mercado».' },
  { d: 'M3 12V4h8l9 9-8 8zM7.5 7.5h.01', text: 'Se acomoda solo en su categoría.' },
  { d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', text: 'Ve cuánto te queda de cada presupuesto.' },
]

// Se lee al cargar, antes de que Supabase limpie el #hash de la URL
const ARRIVED_FROM_RECOVERY = typeof window !== 'undefined' && /type=recovery/.test(window.location.hash)

export default function Welcome() {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Enlace de «¿Olvidaste tu contraseña?» que cayó en la página principal
    if (ARRIVED_FROM_RECOVERY) { router.replace('/auth/reset'); return }
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard')
      else setChecking(false)
    })
  }, [router])

  if (checking) return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <MokiLogo size={28} />
    </div>
  )

  return (
    <main style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: '44px 22px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <MokiIcon size={40} />
        <span style={{ fontWeight: 800, fontSize: 24, letterSpacing: '-0.045em' }}>moki</span>
      </div>

      {/* Demo: así se ve registrar un gasto */}
      <div aria-label="Ejemplo: escribes 1200 gasolina pemex y se guarda como gasto de Transporte"
        style={{ marginTop: 20, height: 316, borderRadius: 16, background: 'linear-gradient(180deg, #145238 0%, #06241A 100%)', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
        <div aria-hidden="true" style={{ position: 'absolute', right: -50, bottom: -36, opacity: 0.08 }}>
          <MokiMark size={260} ink="var(--bg)" bg="#0E3A29" />
        </div>
        <div aria-hidden="true">
          <div style={{ position: 'absolute', left: 18, top: 16, fontSize: 12, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase', color: '#A9C8B4' }}>Así de fácil</div>
          <div style={{ position: 'absolute', left: 16, right: 16, top: 42, height: 48, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 8px 0 14px', fontSize: 16, boxShadow: '0 6px 18px rgba(0,0,0,0.25)' }}>
            <span style={{ flex: 1 }}>1200 gasolina pemex<span style={{ display: 'inline-block', width: 2, height: 18, background: 'var(--text)', marginLeft: 2, verticalAlign: -3, animation: 'pulse 1.1s infinite' }} /></span>
            <span style={{ height: 30, padding: '0 10px', borderRadius: 7, background: 'var(--text)', color: 'var(--bg)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center' }}>Enter</span>
          </div>
          <div style={{ position: 'absolute', left: 16, right: 16, top: 100, height: 62, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', boxShadow: '0 10px 24px rgba(0,0,0,0.3)' }}>
            <span style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {icon('M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 8h5M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3')}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>Gasolina Pemex</span>
              <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>Transporte · Hoy</span>
            </span>
            <span style={{ fontWeight: 800, fontSize: 16 }}>$1,200</span>
          </div>
          <div style={{ position: 'absolute', left: 14, top: 184, width: 196, borderRadius: 10, background: 'var(--bg)', padding: '12px 14px', transform: 'rotate(-3deg)', boxShadow: '0 12px 26px rgba(0,0,0,0.32)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}><span>Transporte</span><span style={{ color: 'var(--muted)' }}>82%</span></div>
            <div style={{ height: 6, borderRadius: 3, background: '#E2D9C6', marginTop: 8 }}><div style={{ width: '82%', height: '100%', borderRadius: 3, background: 'var(--text)' }} /></div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 7 }}>Te quedan <strong style={{ color: 'var(--text)' }}>$360</strong> este mes</div>
          </div>
          <div style={{ position: 'absolute', right: 14, top: 268, borderRadius: 22, background: 'var(--gold)', padding: '9px 14px 9px 10px', display: 'flex', alignItems: 'center', gap: 8, transform: 'rotate(4deg)', boxShadow: '0 10px 22px rgba(0,0,0,0.3)', fontSize: 13, fontWeight: 800, color: '#3A2A00' }}>
            <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#FFE68A', boxShadow: 'inset 0 0 0 3px #C48D0D' }} />12% menos que el mes pasado
          </div>
        </div>
      </div>

      <h1 style={{ margin: '24px 0 0', fontWeight: 800, fontSize: 34, lineHeight: 1.06, letterSpacing: '-1.3px' }}>Tus gastos,<br />en una línea.</h1>
      <ul style={{ listStyle: 'none', marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {BENEFITS.map(b => (
          <li key={b.text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon(b.d)}</span>
            <span style={{ fontSize: 15, lineHeight: 1.35 }}>{b.text}</span>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: 'auto', paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Link href="/auth?mode=register" className="moki-btn">Empezar gratis</Link>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 44, fontSize: 14, color: 'var(--muted)' }}>
          ¿Ya tienes cuenta?&nbsp;<Link href="/auth" className="moki-link">Entrar</Link>
        </div>
      </div>
    </main>
  )
}
