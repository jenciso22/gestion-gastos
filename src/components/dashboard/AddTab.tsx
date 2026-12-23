import { useRef } from 'react'
import type { Expense } from '@/types'
import { fmtMXN } from '@/types'
import { Icon, ICONS, CategoryIcon } from '@/components/icons'
import { todayStr, yesterdayStr, dayLabel, shortDate, monthLabel, currentMonthKey, daysLeftInMonth } from '@/lib/dates'

type Props = {
  name: string
  input: string
  setInput: (v: string) => void
  expenseDate: string
  setExpenseDate: (v: string) => void
  onAdd: () => void
  saving: boolean
  resultMsg: { type: 'ok' | 'err'; text: string } | null
  monthSpent: number
  monthBudget: number
  recent: Expense[]
  onOpen: (e: Expense) => void
  goTo: (t: 'list' | 'budget' | 'settings') => void
}

export default function AddTab(p: Props) {
  const dateRef = useRef<HTMLInputElement>(null)
  const today = todayStr(), yesterday = yesterdayStr()
  const isOther = p.expenseDate !== today && p.expenseDate !== yesterday
  const pct = p.monthBudget > 0 ? Math.min(100, p.monthSpent / p.monthBudget * 100) : 0
  const over = p.monthBudget > 0 && p.monthSpent > p.monthBudget
  const days = daysLeftInMonth()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Hola, {p.name}</div>
          <h1 className="moki-h1" style={{ marginTop: 2 }}>Nuevo gasto</h1>
        </div>
        <button onClick={() => p.goTo('settings')} aria-label="Ajustes"
          style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--surface2)', border: '1px solid var(--border)', fontFamily: 'var(--font)', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
          {p.name.charAt(0).toUpperCase()}
        </button>
      </header>

      {/* Mes en curso */}
      <section className="moki-card" style={{ padding: '16px 18px', borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 13, color: 'var(--muted)' }}>
          <span>{monthLabel(currentMonthKey(), false)}</span>
          {p.monthBudget > 0
            ? <span>Presupuesto {fmtMXN(p.monthBudget)}</span>
            : <button onClick={() => p.goTo('budget')} className="moki-link" style={{ fontSize: 13 }}>Definir presupuesto</button>}
        </div>
        <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: '-1.5px', marginTop: 4 }}>{fmtMXN(p.monthSpent)}</div>
        {p.monthBudget > 0 && (
          <>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--border)', marginTop: 12, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: over ? 'var(--red)' : 'var(--text)', transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: 13, color: over ? 'var(--red)' : 'var(--muted)', marginTop: 8 }}>
              {over
                ? <>Te pasaste por <strong>{fmtMXN(p.monthSpent - p.monthBudget)}</strong></>
                : <>Te quedan <span style={{ color: 'var(--text)', fontWeight: 600 }}>{fmtMXN(p.monthBudget - p.monthSpent)}</span> · {days === 0 ? 'último día' : `${days} ${days === 1 ? 'día' : 'días'}`}</>}
            </div>
          </>
        )}
      </section>

      {/* Captura rápida */}
      <form onSubmit={e => { e.preventDefault(); p.onAdd() }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <label htmlFor="quick" style={{ fontSize: 13, color: 'var(--muted)' }}>Escribe monto y descripción</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'var(--surface)', border: '1px solid var(--text)', borderRadius: 12, padding: '6px 6px 6px 16px' }}>
          <input id="quick" value={p.input} onChange={e => p.setInput(e.target.value)} placeholder="ej: 1200 gasolina pemex"
            autoComplete="off" enterKeyHint="done"
            style={{ flex: 1, minWidth: 0, height: 44, border: 'none', background: 'none', fontSize: 17, outline: 'none' }} />
          <button type="submit" disabled={p.saving || !p.input.trim()} aria-label="Agregar gasto"
            style={{ width: 44, height: 44, borderRadius: 10, border: 'none', background: 'var(--accent)', color: 'var(--on-accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: p.saving || !p.input.trim() ? 0.45 : 1 }}>
            <Icon d={ICONS.arrowRight} size={20} width={2.2} />
          </button>
        </div>
        <div role="group" aria-label="Fecha del gasto" style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="moki-chip" aria-pressed={p.expenseDate === today} onClick={() => p.setExpenseDate(today)}>
            <Icon d={ICONS.calendar} size={15} />Hoy
          </button>
          <button type="button" className="moki-chip" aria-pressed={p.expenseDate === yesterday} onClick={() => p.setExpenseDate(yesterday)}>Ayer</button>
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <button type="button" className="moki-chip" aria-pressed={isOther} onClick={() => { const el = dateRef.current; if (el?.showPicker) el.showPicker(); else el?.focus() }}>
              {isOther ? shortDate(p.expenseDate) : 'Otra fecha'}
            </button>
            <input ref={dateRef} type="date" max={today} value={p.expenseDate} aria-label="Elegir otra fecha"
              onChange={e => e.target.value && p.setExpenseDate(e.target.value)}
              style={{ position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none', width: '100%' }} tabIndex={-1} />
          </span>
        </div>
      </form>

      {p.resultMsg && (
        <div role="status" style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, fontSize: 14, fontWeight: 600, animation: 'fadeIn 0.2s',
          background: p.resultMsg.type === 'ok' ? 'var(--surface)' : 'rgba(200,71,47,0.08)',
          border: `1px solid ${p.resultMsg.type === 'ok' ? 'var(--border)' : 'rgba(200,71,47,0.3)'}`,
          color: p.resultMsg.type === 'ok' ? 'var(--text)' : 'var(--red)',
        }}>
          <span style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: p.resultMsg.type === 'ok' ? 'var(--text)' : 'var(--red)', color: 'var(--bg)' }}>
            <Icon d={p.resultMsg.type === 'ok' ? ICONS.check : ICONS.close} size={14} width={2.6} />
          </span>
          {p.resultMsg.text}
        </div>
      )}

      {p.recent.length > 0 && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Recientes</h2>
            <button onClick={() => p.goTo('list')} className="moki-link" style={{ fontSize: 13 }}>Ver todo</button>
          </div>
          {p.recent.map(e => (
            <button key={e.id} onClick={() => p.onOpen(e)} className="moki-row" aria-label={`Editar ${e.description}`}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '8px 6px', margin: '0 -6px', border: 'none', background: 'none', borderRadius: 10, textAlign: 'left', fontFamily: 'var(--font)', color: 'var(--text)', boxSizing: 'content-box' }}>
              <CategoryIcon name={e.category} size={40} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.description}</span>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginTop: 1 }}>{e.category} · {dayLabel(e.expense_date)}</span>
              </span>
              <span style={{ fontWeight: 700, fontSize: 15 }}>{fmtMXN(e.amount)}</span>
            </button>
          ))}
        </section>
      )}
    </div>
  )
}
