import type { Expense } from '@/types'
import { fmtMXN } from '@/types'
import { Icon, ICONS, CATEGORY_ICONS } from '@/components/icons'
import { monthLabel, shiftMonth, currentMonthKey, todayStr } from '@/lib/dates'
import MonthSwitcher from './MonthSwitcher'
import EmptyMoki from './EmptyMoki'

type Props = {
  month: string
  setMonth: (m: string) => void
  minMonth: string
  all: Expense[]
  monthExpenses: Expense[]
  getBudget: (cat: string) => number   // límites del mes en curso
  goBudget: () => void
  monthIncome: number
}

const compact = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : fmtMXN(n)

export default function SummaryTab({ month, setMonth, minMonth, all, monthExpenses, getBudget, goBudget, monthIncome }: Props) {
  const isCurrent = month === currentMonthKey()
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0)

  // Comparación con el mes anterior; si es el mes en curso, solo hasta el mismo día
  const prevKey = shiftMonth(month, -1)
  const cutoffDay = isCurrent ? Number(todayStr().slice(8)) : 31
  const prevTotal = all
    .filter(e => e.expense_date.startsWith(prevKey) && Number(e.expense_date.slice(8)) <= cutoffDay)
    .reduce((s, e) => s + e.amount, 0)
  const diffPct = prevTotal > 0 ? Math.round((total - prevTotal) / prevTotal * 100) : null
  const prevName = monthLabel(prevKey, false).toLowerCase()

  // Gasto por semana: 1–7, 8–14, 15–21, 22–fin
  const weeks = [0, 0, 0, 0]
  monthExpenses.forEach(e => { weeks[Math.min(3, Math.floor((Number(e.expense_date.slice(8)) - 1) / 7))] += e.amount })
  const maxWeek = Math.max(...weeks, 1)
  const thisWeek = isCurrent ? Math.min(3, Math.floor((Number(todayStr().slice(8)) - 1) / 7)) : -1

  const cats: Record<string, number> = {}
  monthExpenses.forEach(e => { cats[e.category] = (cats[e.category] || 0) + e.amount })
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1])
  const maxCat = sorted[0]?.[1] || 1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 className="moki-h1">Resumen</h1>
      <MonthSwitcher month={month} setMonth={setMonth} minMonth={minMonth} />

      {monthExpenses.length === 0 ? (
        <EmptyMoki title="Mes en blanco" text={`No hay gastos en ${monthLabel(month, false).toLowerCase()}. Cuando registres alguno, verás aquí en qué se fue.`} />
      ) : (
        <>
          <section className="moki-card" style={{ padding: 18, borderRadius: 14 }}>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Gastado en {monthLabel(month, false).toLowerCase()}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 800, fontSize: 40, letterSpacing: '-2px' }}>{fmtMXN(total)}</span>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{monthExpenses.length} {monthExpenses.length === 1 ? 'gasto' : 'gastos'}</span>
            </div>
            {diffPct !== null && diffPct !== 0 && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 13, color: '#3E4F46' }}>
                <Icon d={diffPct < 0 ? ICONS.arrowDown : ICONS.arrowUp} size={15} width={2.2} />
                {Math.abs(diffPct)}% {diffPct < 0 ? 'menos' : 'más'} que {prevName}{isCurrent ? ' a esta fecha' : ''}
              </div>
            )}
            {monthIncome > 0 && (
              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, padding: '5px 10px', borderRadius: 8, background: 'var(--bg)', color: '#3E4F46' }}>
                  Ingresos <strong style={{ color: 'var(--green)' }}>{fmtMXN(monthIncome)}</strong>
                </span>
                <span style={{ fontSize: 13, padding: '5px 10px', borderRadius: 8, background: 'var(--bg)', color: '#3E4F46' }}>
                  {monthIncome >= total
                    ? <>Ahorro <strong style={{ color: 'var(--text)' }}>{fmtMXN(monthIncome - total)}</strong> · {Math.round((monthIncome - total) / monthIncome * 100)}%</>
                    : <>Salió <strong style={{ color: 'var(--red)' }}>{fmtMXN(total - monthIncome)}</strong> más de lo que entró</>}
                </span>
              </div>
            )}
            <div role="img" aria-label={`Gasto por semana: ${weeks.map((w, i) => `semana ${i + 1} ${fmtMXN(w)}`).join(', ')}`}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, alignItems: 'end', height: 96, marginTop: 18 }}>
              {weeks.map((w, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>{w > 0 ? compact(w) : ''}</span>
                  <div style={{ width: '100%', height: w > 0 ? `${Math.max(6, w / maxWeek * 64)}px` : 3, borderRadius: 6, background: i === thisWeek || (thisWeek < 0 && w === maxWeek) ? 'var(--text)' : '#D8CFBD', transition: 'height 0.4s' }} />
                </div>
              ))}
            </div>
            <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, marginTop: 6, fontSize: 11, color: '#6B7A71', textAlign: 'center' }}>
              <span>Sem 1</span><span>Sem 2</span><span>Sem 3</span><span>Sem 4</span>
            </div>
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <h2 style={{ fontSize: 15, fontWeight: 600 }}>Por categoría</h2>
              <button onClick={goBudget} className="moki-link" style={{ fontSize: 13 }}>Presupuestos</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {sorted.map(([cat, val]) => {
                const budget = isCurrent ? getBudget(cat) : 0
                const over = budget > 0 && val > budget
                const pct = budget > 0 ? Math.min(100, val / budget * 100) : val / maxCat * 100
                const note = budget > 0 ? (over ? `Te pasaste ${fmtMXN(val - budget)}` : `${Math.round(val / budget * 100)}% del límite`) : ''
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Icon d={CATEGORY_ICONS[cat] || CATEGORY_ICONS.Otros} size={18} />
                      <span style={{ flex: 1, minWidth: 0, fontSize: 14 }}>{cat}</span>
                      {note && <span style={{ fontSize: 12, color: over ? 'var(--red)' : 'var(--muted)' }}>{note}</span>}
                      <span style={{ fontWeight: 700, fontSize: 14, minWidth: 64, textAlign: 'right' }}>{fmtMXN(val)}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: '#EDE6D8', marginTop: 7, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: over ? 'var(--red)' : 'var(--text)', transition: 'width 0.4s' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
