import { useState } from 'react'
import { Icon, ICONS } from '@/components/icons'
import type { CategoryRule } from '@/types'

type Props = {
  name: string
  email: string
  partnerName: string | null
  inviteCode: string
  joiningCode: string
  setJoiningCode: (v: string) => void
  onJoin: () => void
  joinMsg: string
  onSignOut: () => void
  recurringCount: number
  onManageRecurring: () => void
  rules: CategoryRule[]
  onDeleteRule: (r: CategoryRule) => void
}

export default function SettingsTab(p: Props) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try { await navigator.clipboard.writeText(p.inviteCode); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* sin permiso */ }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <h1 className="moki-h1">Ajustes</h1>

      <section className="moki-card" style={{ padding: 16, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div aria-hidden="true" style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--text)', color: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20, flexShrink: 0 }}>
          {p.name.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>{p.name}</div>
          <div style={{ fontSize: 14, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.email}</div>
        </div>
        <span style={{ fontSize: 12, padding: '4px 10px', borderRadius: 10, background: '#EDE6D8', color: '#3E4F46', flexShrink: 0 }}>
          {p.partnerName ? 'Compartido' : 'Individual'}
        </span>
      </section>

      <section>
        <h2 className="moki-section-title" style={{ margin: '0 0 8px 2px' }}>Pagos fijos</h2>
        <button onClick={p.onManageRecurring} className="moki-card moki-row"
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', height: 56, fontSize: 15, fontFamily: 'var(--font)', color: 'var(--text)', textAlign: 'left' }}>
          <Icon d={ICONS.repeat} size={19} />
          <span style={{ flex: 1 }}>Renta, suscripciones, sueldo…</span>
          <span style={{ color: 'var(--muted)', fontSize: 14 }}>{p.recurringCount || 'Agregar'}</span>
          <span style={{ color: '#A8B0AB' }}><Icon d={ICONS.chevronRight} size={16} /></span>
        </button>
      </section>

      <section>
        <h2 className="moki-section-title" style={{ margin: '0 0 8px 2px' }}>Lo que Moki aprendió</h2>
        <div className="moki-card" style={{ overflow: 'hidden' }}>
          {p.rules.length === 0 ? (
            <p style={{ display: 'flex', gap: 10, padding: 16, fontSize: 14, lineHeight: 1.45, color: '#3E4F46' }}>
              <span style={{ color: 'var(--sage)', flexShrink: 0, marginTop: 1 }}><Icon d={ICONS.sparkle} size={18} /></span>
              Cuando cambies la categoría de un gasto, Moki lo recordará para la próxima vez que escribas lo mismo.
            </p>
          ) : p.rules.map((r, i) => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 4px 4px 16px', minHeight: 52, borderTop: i ? '1px solid #EFE9DC' : 'none' }}>
              <span style={{ flex: 1, minWidth: 0, fontSize: 15 }}>
                <strong style={{ fontWeight: 600 }}>«{r.keyword}»</strong>
                <span style={{ color: 'var(--muted)' }}> → {r.category}</span>
              </span>
              <button onClick={() => p.onDeleteRule(r)} aria-label={`Olvidar «${r.keyword}»`} className="moki-icon-btn" style={{ color: 'var(--muted)' }}>
                <Icon d={ICONS.close} size={17} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="moki-section-title" style={{ margin: '0 0 8px 2px' }}>Compartir gastos</h2>
        <div className="moki-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {p.partnerName ? (
            <p style={{ fontSize: 14, lineHeight: 1.45, color: '#3E4F46' }}>Compartes tus gastos con <strong style={{ color: 'var(--text)' }}>{p.partnerName}</strong>.</p>
          ) : (
            <>
              <p style={{ fontSize: 14, lineHeight: 1.45, color: '#3E4F46' }}>Opcional. Comparte este código para que otra persona registre gastos contigo.</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg)', border: '1px dashed #D8D0BF', borderRadius: 10, padding: '6px 6px 6px 16px' }}>
                <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: 5 }}>{p.inviteCode}</span>
                <button onClick={copy} style={{ height: 44, padding: '0 14px', borderRadius: 10, border: 'none', background: '#EDE6D8', fontSize: 14, fontFamily: 'var(--font)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <Icon d={copied ? ICONS.check : ICONS.copy} size={17} />{copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
              <form onSubmit={e => { e.preventDefault(); p.onJoin() }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label htmlFor="join" style={{ fontSize: 13, color: 'var(--muted)' }}>¿Te compartieron un código?</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input id="join" value={p.joiningCode} onChange={e => p.setJoiningCode(e.target.value.toUpperCase())} placeholder="ABC123" maxLength={6}
                    autoCapitalize="characters" autoComplete="off"
                    style={{ flex: 1, minWidth: 0, height: 48, padding: '0 14px', fontSize: 16, letterSpacing: 3, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, outline: 'none' }} />
                  <button type="submit" disabled={!p.joiningCode.trim()}
                    style={{ height: 48, padding: '0 18px', borderRadius: 10, border: '1px solid var(--text)', background: 'none', fontSize: 14, fontWeight: 600, fontFamily: 'var(--font)', cursor: 'pointer' }}>Unirme</button>
                </div>
                {p.joinMsg && <div role="status" style={{ fontSize: 13, color: p.joinMsg.startsWith('¡') ? 'var(--green)' : 'var(--red)' }}>{p.joinMsg}</div>}
              </form>
            </>
          )}
        </div>
      </section>

      <section>
        <h2 className="moki-section-title" style={{ margin: '0 0 8px 2px' }}>Cuenta</h2>
        <div className="moki-card" style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', height: 52, fontSize: 15 }}>
            <span>Moneda</span><span style={{ color: 'var(--muted)' }}>MXN · Peso mexicano</span>
          </div>
          <button onClick={p.onSignOut} className="moki-row"
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', height: 52, border: 'none', borderTop: '1px solid #EFE9DC', background: 'none', color: 'var(--red)', fontSize: 15, fontWeight: 600, fontFamily: 'var(--font)' }}>
            <Icon d={ICONS.logout} size={19} />Cerrar sesión
          </button>
        </div>
      </section>
    </div>
  )
}
