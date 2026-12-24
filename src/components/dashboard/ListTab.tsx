import { useState } from 'react'
import type { Expense, Income } from '@/types'
import { fmtMXN, normalizeText } from '@/types'
import { Icon, ICONS, CategoryIcon } from '@/components/icons'
import { dayLabel, monthLabel, monthKeyOf, todayStr } from '@/lib/dates'
import MonthSwitcher from './MonthSwitcher'
import EmptyMoki from './EmptyMoki'

type Props = {
  month: string
  setMonth: (m: string) => void
  minMonth: string
  all: Expense[]                // todos, ordenados por fecha
  expenses: Expense[]           // ya filtrados por mes y ordenados
  incomes: Income[]             // ingresos del mes
  onOpen: (e: Expense) => void
  onOpenIncome: (i: Income) => void
  payerName?: (e: Expense) => string | undefined
}

type Row = { kind: 'expense'; item: Expense; date: string } | { kind: 'income'; item: Income; date: string }

/** Agrupa por día; el subtotal del día cuenta solo gastos */
function groupByDay(rows: Row[]) {
  const groups: { day: string; rows: Row[]; total: number }[] = []
  for (const r of rows) {
    const g = groups[groups.length - 1]
    const add = r.kind === 'expense' ? r.item.amount : 0
    if (g && g.day === r.date) { g.rows.push(r); g.total += add }
    else groups.push({ day: r.date, rows: [r], total: add })
  }
  return groups
}

/** 'Hoy', 'Ayer', 'lun 21 dic', y el año si no es el actual */
function longDayLabel(d: string) {
  const label = dayLabel(d)
  return d.slice(0, 4) !== todayStr().slice(0, 4) ? `${label} ${d.slice(0, 4)}` : label
}

export default function ListTab({ month, setMonth, minMonth, all, expenses, incomes, onOpen, onOpenIncome, payerName }: Props) {
  const [query, setQuery] = useState('')
  const q = normalizeText(query)
  const searching = q.length > 0

  const found = searching
    ? all.filter(e => normalizeText(`${e.description} ${e.category} ${e.merchant || ''}`).includes(q))
    : []

  const rows: Row[] = searching
    ? found.map(e => ({ kind: 'expense', item: e, date: e.expense_date }))
    : [
      ...expenses.map(e => ({ kind: 'expense' as const, item: e, date: e.expense_date })),
      ...incomes.map(i => ({ kind: 'income' as const, item: i, date: i.income_date })),
    ].sort((a, b) => b.date.localeCompare(a.date) || (a.kind === 'income' ? -1 : 1))

  const list = searching ? found : expenses
  const total = list.reduce((s, e) => s + e.amount, 0)
  const incomeTotal = searching ? 0 : incomes.reduce((s, i) => s + i.amount, 0)
  const groups = groupByDay(rows)

  // En búsqueda: cuántos meses distintos abarca, para dar contexto
  const months = new Set(found.map(e => monthKeyOf(e.expense_date))).size

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 className="moki-h1">Gastos</h1>

      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 14, top: 13, color: 'var(--muted)' }}><Icon d={ICONS.search} size={19} /></span>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar: uber, oxxo, regalo…"
          aria-label="Buscar en todos tus gastos" autoComplete="off" enterKeyHint="search"
          style={{ width: '100%', height: 46, padding: '0 42px 0 42px', fontSize: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, outline: 'none', fontFamily: 'var(--font)', color: 'var(--text)' }} />
        {searching && (
          <button onClick={() => setQuery('')} aria-label="Borrar búsqueda" className="moki-icon-btn"
            style={{ position: 'absolute', right: 1, top: 1, color: 'var(--muted)' }}>
            <Icon d={ICONS.close} size={17} />
          </button>
        )}
      </div>

      {!searching && <MonthSwitcher month={month} setMonth={setMonth} minMonth={minMonth} />}

      {searching && found.length === 0 ? (
        <EmptyMoki title="No encontré nada" text={`Ningún gasto dice «${query.trim()}». Prueba con otra palabra.`} />
      ) : !searching && rows.length === 0 ? (
        <EmptyMoki title="Aquí no hay nada… todavía" text="Cuando registres un gasto de este mes, aparecerá aquí." />
      ) : (
        <>
          {searching ? (
            <section className="moki-card" style={{ padding: '14px 16px', borderRadius: 12 }}>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                «{query.trim()}» · {found.length} {found.length === 1 ? 'gasto' : 'gastos'}{months > 1 ? ` en ${months} meses` : months === 1 ? ` en ${monthLabel(monthKeyOf(found[0].expense_date), true).toLowerCase()}` : ''}
              </div>
              <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: '-1px', marginTop: 2 }}>{fmtMXN(total)}</div>
            </section>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 2px', fontSize: 14, color: 'var(--muted)', flexWrap: 'wrap', gap: 4 }}>
              <span>{expenses.length} {expenses.length === 1 ? 'gasto' : 'gastos'}{incomeTotal > 0 && <> · <span style={{ color: 'var(--green)', fontWeight: 600 }}>+{fmtMXN(incomeTotal)}</span> de ingresos</>}</span>
              <span>Total <span style={{ fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>{fmtMXN(total)}</span></span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {groups.map(g => (
              <section key={g.day}>
                <h2 className="moki-section-title" style={{ display: 'flex', justifyContent: 'space-between', padding: '0 2px 6px' }}>
                  <span>{searching ? longDayLabel(g.day) : dayLabel(g.day)}</span><span>{g.total > 0 ? fmtMXN(g.total) : ''}</span>
                </h2>
                <div className="moki-card" style={{ overflow: 'hidden' }}>
                  {g.rows.map((r, i) => {
                    const rowStyle: React.CSSProperties = { width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', border: 'none', borderTop: i ? '1px solid #EFE9DC' : 'none', background: 'none', textAlign: 'left', fontFamily: 'var(--font)', color: 'var(--text)' }
                    if (r.kind === 'income') {
                      const inc = r.item
                      return (
                        <button key={`i-${inc.id}`} onClick={() => onOpenIncome(inc)} className="moki-row" aria-label={`Editar ingreso ${inc.description}, ${fmtMXN(inc.amount)}`} style={rowStyle}>
                          <span style={{ width: 38, height: 38, borderRadius: 8, background: 'var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon d={ICONS.income} size={18} /></span>
                          <span style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ display: 'block', fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inc.description}</span>
                            <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>Ingreso</span>
                          </span>
                          <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--green)' }}>+{fmtMXN(inc.amount)}</span>
                          <span style={{ color: '#A8B0AB' }}><Icon d={ICONS.chevronRight} size={16} /></span>
                        </button>
                      )
                    }
                    const e = r.item
                    const payer = payerName?.(e)
                    return (
                      <button key={e.id} onClick={() => onOpen(e)} className="moki-row" aria-label={`Editar ${e.description}, ${fmtMXN(e.amount)}`} style={rowStyle}>
                        <CategoryIcon name={e.category} />
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: 'block', fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.description}</span>
                          <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>{e.category}{payer ? ` · ${payer}` : ''}</span>
                        </span>
                        <span style={{ fontWeight: 700, fontSize: 15 }}>{fmtMXN(e.amount)}</span>
                        <span style={{ color: '#A8B0AB' }}><Icon d={ICONS.chevronRight} size={16} /></span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
