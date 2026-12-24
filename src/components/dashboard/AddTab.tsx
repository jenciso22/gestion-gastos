import { useRef, useState } from 'react'
import type { Expense, Recurring } from '@/types'
import { fmtMXN } from '@/types'
import { Icon, ICONS, CategoryIcon } from '@/components/icons'
import { todayStr, yesterdayStr, dayLabel, shortDate, monthLabel, currentMonthKey, daysLeftInMonth } from '@/lib/dates'
import { dueDateThisMonth } from '@/lib/recurring'
import { Segmented } from './Sheet'

export type AddMode = 'expense' | 'income'

type Props = {
  name: string
  mode: AddMode
  setMode: (m: AddMode) => void
  input: string
  setInput: (v: string) => void
  expenseDate: string
  setExpenseDate: (v: string) => void
  onAdd: () => void
  saving: boolean
  resultMsg: { type: 'ok' | 'err'; text: string } | null
  monthSpent: number
  monthBudget: number
  monthIncome: number
  recent: Expense[]
  onOpen: (e: Expense) => void
  goTo: (t: 'list' | 'budget' | 'settings') => void
  /** Pagos fijos cuyo día ya llegó y no se han registrado */
  due: Recurring[]
  /** El siguiente pago fijo del mes, si no hay pendientes */
  next: Recurring | null
  busyRecurring: string | null
  onPayRecurring: (r: Recurring, amount: number) => void
  onSkipRecurring: (r: Recurring) => void
  onManageRecurring: () => void
  /** Tarjeta de cierre de mes (si toca mostrarla) */
  monthClose: React.ReactNode
}

export default function AddTab(p: Props) {
  const dateRef = useRef<HTMLInputElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Monto editable de cada pago fijo pendiente (la luz no cuesta lo mismo cada mes)
  const [amounts, setAmounts] = useState<Record<string, string>>({})
  const today = todayStr(), yesterday = yesterdayStr()
  const isOther = p.expenseDate !== today && p.expenseDate !== yesterday
  const pct = p.monthBudget > 0 ? Math.min(100, p.monthSpent / p.monthBudget * 100) : 0
  const overBudget = p.monthBudget > 0 && p.monthSpent > p.monthBudget
  const days = daysLeftInMonth()
  const daysText = days === 0 ? 'último día' : `${days === 1 ? 'falta 1 día' : `faltan ${days} días`}`
  const isIncome = p.mode === 'income'
  const hasIncome = p.monthIncome > 0
  const left = p.monthIncome - p.monthSpent

  function switchToIncome() {
    p.setMode('income')
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Hola, {p.name}</div>
          <h1 className="moki-h1" style={{ marginTop: 2 }}>{isIncome ? 'Nuevo ingreso' : 'Nuevo gasto'}</h1>
        </div>
        <button onClick={() => p.goTo('settings')} aria-label="Ajustes"
          style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--surface2)', border: '1px solid var(--border)', fontFamily: 'var(--font)', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
          {p.name.charAt(0).toUpperCase()}
        </button>
      </header>

      {p.monthClose}

      {/* Mes en curso */}
      <section className="moki-card" style={{ padding: '16px 18px', borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 13, color: 'var(--muted)' }}>
          <span>{hasIncome ? (left >= 0 ? `Te quedan en ${monthLabel(currentMonthKey(), false).toLowerCase()}` : 'Este mes') : monthLabel(currentMonthKey(), false)}</span>
          {!hasIncome && (p.monthBudget > 0
            ? <span>Presupuesto {fmtMXN(p.monthBudget)}</span>
            : <button onClick={() => p.goTo('budget')} className="moki-link" style={{ fontSize: 13 }}>Definir presupuesto</button>)}
        </div>

        {hasIncome ? (
          <>
            <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: '-1.5px', marginTop: 4, color: left < 0 ? 'var(--red)' : undefined }}>
              {left < 0 ? `−${fmtMXN(-left)}` : fmtMXN(left)}
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
              {left < 0 ? 'Salió más de lo que entró · ' : ''}Entraron <span style={{ color: 'var(--green)', fontWeight: 600 }}>{fmtMXN(p.monthIncome)}</span> · Gastaste <span style={{ color: 'var(--text)', fontWeight: 600 }}>{fmtMXN(p.monthSpent)}</span>
            </div>
          </>
        ) : (
          <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: '-1.5px', marginTop: 4 }}>{fmtMXN(p.monthSpent)}</div>
        )}

        {p.monthBudget > 0 && (
          <>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--border)', marginTop: 12, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: overBudget ? 'var(--red)' : 'var(--text)', transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: 13, color: overBudget ? 'var(--red)' : 'var(--muted)', marginTop: 8 }}>
              {hasIncome
                ? (overBudget
                  ? <>Presupuesto: te pasaste por <strong>{fmtMXN(p.monthSpent - p.monthBudget)}</strong></>
                  : <>Presupuesto: {Math.round(pct)}% usado de {fmtMXN(p.monthBudget)} · {daysText}</>)
                : (overBudget
                  ? <>Te pasaste por <strong>{fmtMXN(p.monthSpent - p.monthBudget)}</strong></>
                  : <>Te quedan <span style={{ color: 'var(--text)', fontWeight: 600 }}>{fmtMXN(p.monthBudget - p.monthSpent)}</span> · {daysText}</>)}
            </div>
          </>
        )}

        {!hasIncome && (
          <button onClick={switchToIncome} className="moki-link" style={{ fontSize: 13, marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Icon d={ICONS.plus} size={14} width={2.4} />Registrar un ingreso para ver cuánto te queda
          </button>
        )}
      </section>

      {/* Pagos fijos pendientes */}
      {p.due.length > 0 && (
        <section aria-labelledby="due-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <h2 id="due-title" style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon d={ICONS.repeat} size={16} />Pagos fijos de este mes
            </h2>
            <button onClick={p.onManageRecurring} className="moki-link" style={{ fontSize: 13 }}>Administrar</button>
          </div>
          <div className="moki-card" style={{ overflow: 'hidden' }}>
            {p.due.map((r, i) => {
              const inc = r.kind === 'income'
              const busy = p.busyRecurring === r.id
              const when = dueDateThisMonth(r)
              return (
                <div key={r.id} style={{ padding: '12px 14px', borderTop: i ? '1px solid #EFE9DC' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {inc
                      ? <span style={{ width: 38, height: 38, borderRadius: 8, background: 'var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon d={ICONS.income} size={18} /></span>
                      : <CategoryIcon name={r.category || 'Otros'} />}
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.description}</span>
                      <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>{when === today ? 'Toca hoy' : `Tocaba el ${shortDate(when)}`}</span>
                    </span>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 700, fontSize: 15, color: inc ? 'var(--green)' : 'var(--text)', borderBottom: '1.5px dashed #C9C0AE', paddingBottom: 1 }}>
                      <span aria-hidden="true">{inc ? '+$' : '$'}</span>
                      <input type="text" inputMode="decimal" aria-label={`Monto de ${r.description} este mes`}
                        value={amounts[r.id] ?? String(r.amount)} onChange={e => setAmounts(a => ({ ...a, [r.id]: e.target.value.replace(/[^\d.]/g, '') }))}
                        style={{ width: `calc(${Math.max(2, (amounts[r.id] ?? String(r.amount)).length)}ch + 3px)`, border: 'none', background: 'none', padding: 0, font: 'inherit', color: 'inherit', textAlign: 'right', outline: 'none' }} />
                    </label>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, paddingLeft: 50 }}>
                    <button onClick={() => p.onPayRecurring(r, Number(amounts[r.id] ?? r.amount))} disabled={busy || !(Number(amounts[r.id] ?? r.amount) > 0)}
                      style={{ height: 36, padding: '0 14px', borderRadius: 9, border: 'none', background: 'var(--text)', color: 'var(--bg)', fontSize: 13, fontWeight: 700, fontFamily: 'var(--font)', display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', opacity: busy ? 0.6 : 1 }}>
                      <Icon d={ICONS.check} size={15} width={2.4} />{inc ? 'Ya lo recibí' : 'Ya lo pagué'}
                    </button>
                    <button onClick={() => p.onSkipRecurring(r)} disabled={busy}
                      style={{ height: 36, padding: '0 12px', borderRadius: 9, border: '1px solid var(--border)', background: 'none', color: 'var(--muted)', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font)', cursor: 'pointer' }}>
                      Este mes no
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Captura rápida */}
      <form onSubmit={e => { e.preventDefault(); p.onAdd() }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Segmented label="Tipo de movimiento" value={p.mode} onChange={p.setMode}
          options={[{ value: 'expense', label: 'Gasto' }, { value: 'income', label: 'Ingreso' }]} />
        <label htmlFor="quick" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Escribe monto y descripción</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'var(--surface)', border: `1px solid ${isIncome ? 'var(--green)' : 'var(--text)'}`, borderRadius: 12, padding: '6px 6px 6px 16px' }}>
          <input id="quick" ref={inputRef} value={p.input} onChange={e => p.setInput(e.target.value)}
            placeholder={isIncome ? 'ej: 20000 sueldo' : 'ej: 1200 gasolina pemex'}
            autoComplete="off" enterKeyHint="done"
            style={{ flex: 1, minWidth: 0, height: 44, border: 'none', background: 'none', fontSize: 17, outline: 'none' }} />
          <button type="submit" disabled={p.saving || !p.input.trim()} aria-label={isIncome ? 'Agregar ingreso' : 'Agregar gasto'}
            style={{ width: 44, height: 44, borderRadius: 10, border: 'none', background: isIncome ? 'var(--green)' : 'var(--accent)', color: 'var(--on-accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: p.saving || !p.input.trim() ? 0.45 : 1 }}>
            <Icon d={ICONS.arrowRight} size={20} width={2.2} />
          </button>
        </div>
        <div role="group" aria-label="Fecha" style={{ display: 'flex', gap: 8 }}>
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

      {p.due.length === 0 && (
        <button onClick={p.onManageRecurring} className="moki-row"
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', margin: '-6px 0 0', border: '1px dashed #D8D0BF', borderRadius: 10, background: 'none', fontSize: 13, color: '#3E4F46', fontFamily: 'var(--font)', textAlign: 'left' }}>
          <Icon d={ICONS.repeat} size={16} />
          <span style={{ flex: 1 }}>
            {p.next
              ? <>Próximo pago fijo: <strong style={{ color: 'var(--text)' }}>{p.next.description}</strong> el {shortDate(dueDateThisMonth(p.next))}</>
              : <>Agrega tus pagos fijos (renta, Netflix, sueldo…) y Moki te los recuerda</>}
          </span>
          <Icon d={ICONS.chevronRight} size={15} />
        </button>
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
