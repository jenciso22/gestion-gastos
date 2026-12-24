import { fmtMXN } from '@/types'
import { CategoryIcon } from '@/components/icons'
import { monthLabel, currentMonthKey, shiftMonth } from '@/lib/dates'

type Props = {
  categories: string[]
  getBudget: (cat: string) => number
  getSpent: (cat: string) => number
  edits: Record<string, string>
  setEdit: (cat: string, val: string) => void
  onSave: () => void
  saving: boolean
  msg: { type: 'ok' | 'err'; text: string } | null
  /** Se copiaron solos del mes anterior al empezar el mes */
  copied: boolean
}

function Ring({ pct, over }: { pct: number; over: boolean }) {
  const r = 26, c = 2 * Math.PI * r
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="34" cy="34" r={r} fill="none" stroke="#EDE6D8" strokeWidth="7" />
      <circle cx="34" cy="34" r={r} fill="none" stroke={over ? 'var(--red)' : 'var(--text)'} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(pct, 100) / 100)} transform="rotate(-90 34 34)" style={{ transition: 'stroke-dashoffset 0.5s' }} />
      <text x="34" y="38.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor" fontFamily="var(--font)">{Math.round(pct)}%</text>
    </svg>
  )
}

export default function BudgetTab({ categories, getBudget, getSpent, edits, setEdit, onSave, saving, msg, copied }: Props) {
  const valueOf = (cat: string) => edits[cat] ?? (getBudget(cat) > 0 ? String(getBudget(cat)) : '')
  const limitOf = (cat: string) => Number(valueOf(cat)) || 0
  const totalBudget = categories.reduce((s, c) => s + limitOf(c), 0)
  const totalSpentBudgeted = categories.filter(c => limitOf(c) > 0).reduce((s, c) => s + getSpent(c), 0)
  const overCount = categories.filter(c => limitOf(c) > 0 && getSpent(c) > limitOf(c)).length
  const dirty = Object.keys(edits).length > 0
  // Categorías con límite o con gasto primero
  const ordered = [...categories].sort((a, b) =>
    Number(limitOf(b) > 0 || getSpent(b) > 0) - Number(limitOf(a) > 0 || getSpent(a) > 0))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="moki-h1">Presupuesto</h1>
        <p style={{ marginTop: 4, fontSize: 14, color: 'var(--muted)' }}>Límites por categoría para {monthLabel(currentMonthKey(), false).toLowerCase()}</p>
      </div>

      {copied && (
        <div role="status" style={{ fontSize: 14, lineHeight: 1.45, color: '#3E4F46', background: 'var(--surface)', border: '1px dashed #D8D0BF', borderRadius: 10, padding: '10px 14px' }}>
          Copié tus límites de {monthLabel(shiftMonth(currentMonthKey(), -1), false).toLowerCase()}. Cámbialos si este mes es distinto.
        </div>
      )}

      <section className="moki-card" style={{ padding: '16px 18px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 16 }}>
        {totalBudget > 0 ? (
          <>
            <Ring pct={totalSpentBudgeted / totalBudget * 100} over={totalSpentBudgeted > totalBudget} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>Llevas</div>
              <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: '-1px' }}>
                {fmtMXN(totalSpentBudgeted)} <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0 }}>de {fmtMXN(totalBudget)}</span>
              </div>
              <div style={{ fontSize: 13, marginTop: 2, color: overCount ? 'var(--red)' : 'var(--muted)' }}>
                {overCount ? `${overCount} ${overCount === 1 ? 'categoría excedida' : 'categorías excedidas'}` : 'Todo dentro del límite'}
              </div>
            </div>
          </>
        ) : (
          <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.45 }}>
            Ponle un límite a las categorías que quieras cuidar. Las demás quedan sin límite.
          </div>
        )}
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ordered.map((cat, i) => {
          const spent = getSpent(cat), limit = limitOf(cat)
          const over = limit > 0 && spent > limit
          const id = `budget-${i}`
          return (
            <div key={cat} className="moki-card" style={{ padding: '12px 12px 12px 14px', borderColor: over ? 'rgba(200,71,47,0.45)' : undefined }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <CategoryIcon name={cat} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label htmlFor={id} style={{ display: 'block', fontSize: 15, fontWeight: 500 }}>{cat}</label>
                  <div style={{ fontSize: 13, color: over ? 'var(--red)' : 'var(--muted)' }}>
                    {over ? `Te pasaste por ${fmtMXN(spent - limit)}` : limit > 0 ? `${fmtMXN(spent)} gastado` : `${fmtMXN(spent)} · sin límite`}
                  </div>
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 10, top: 12, fontSize: 15, color: '#6B7A71' }}>$</span>
                  <input id={id} inputMode="numeric" placeholder="Sin límite" value={valueOf(cat)}
                    onChange={e => setEdit(cat, e.target.value.replace(/[^\d]/g, ''))}
                    style={{ width: 108, height: 44, padding: '0 10px 0 22px', textAlign: 'right', fontSize: 15, fontWeight: 600, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, outline: 'none' }} />
                </div>
              </div>
              {limit > 0 && (
                <div style={{ height: 5, borderRadius: 3, background: '#EDE6D8', marginTop: 10, overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, spent / limit * 100)}%`, height: '100%', borderRadius: 3, background: over ? 'var(--red)' : 'var(--text)' }} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Botón fijo sobre la barra de navegación */}
      <div style={{ position: 'sticky', bottom: 'calc(84px + env(safe-area-inset-bottom))', paddingTop: 12, background: 'linear-gradient(to bottom, rgba(251,245,234,0), var(--bg) 40%)' }}>
        {msg && <div role="status" style={{ textAlign: 'center', fontSize: 13, marginBottom: 8, color: msg.type === 'ok' ? 'var(--green)' : 'var(--red)' }}>{msg.text}</div>}
        <button onClick={onSave} disabled={saving || !dirty} className="moki-btn">
          {saving ? 'Guardando…' : 'Guardar presupuestos'}
        </button>
      </div>
    </div>
  )
}
