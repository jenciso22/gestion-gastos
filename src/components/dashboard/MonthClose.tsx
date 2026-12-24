import { fmtMXN } from '@/types'
import type { Expense, Income, Budget } from '@/types'
import { MokiMark } from '@/components/MokiLogo'
import { Icon, ICONS } from '@/components/icons'
import { monthLabel, monthKeyOf, shiftMonth } from '@/lib/dates'

type Props = {
  month: string             // mes que se cierra, 'YYYY-MM'
  expenses: Expense[]       // todos
  incomes: Income[]         // todos
  budgets: Budget[]         // presupuestos de ese mes
  onSeeSummary: () => void
  onDismiss: () => void
}

const sum = (xs: { amount: number }[]) => xs.reduce((s, x) => s + x.amount, 0)

/** Tarjeta de cierre: uno de los momentos de Moki. Habla en primera persona y nunca regaña. */
export default function MonthClose({ month, expenses, incomes, budgets, onSeeSummary, onDismiss }: Props) {
  const mine = expenses.filter(e => monthKeyOf(e.expense_date) === month)
  const total = sum(mine)
  const prevKey = shiftMonth(month, -1)
  const prevTotal = sum(expenses.filter(e => monthKeyOf(e.expense_date) === prevKey))
  const income = sum(incomes.filter(i => monthKeyOf(i.income_date) === month))
  const name = monthLabel(month, false)
  const prevName = monthLabel(prevKey, false).toLowerCase()

  const byCat: Record<string, number> = {}
  mine.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + e.amount })
  const [topCat, topVal] = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0] || ['', 0]

  const withLimit = budgets.filter(b => b.amount > 0)
  const kept = withLimit.filter(b => (byCat[b.category] || 0) <= b.amount).length

  const lines: React.ReactNode[] = []
  if (prevTotal > 0 && total !== prevTotal) {
    const diff = Math.abs(total - prevTotal)
    lines.push(<>Gastaste <strong>{fmtMXN(total)}</strong>, {fmtMXN(diff)} {total < prevTotal ? 'menos' : 'más'} que {prevName}.</>)
  } else {
    lines.push(<>Gastaste <strong>{fmtMXN(total)}</strong> en {mine.length} {mine.length === 1 ? 'gasto' : 'gastos'}.</>)
  }
  if (income > 0) {
    const left = income - total
    lines.push(left >= 0
      ? <>Te sobraron <strong>{fmtMXN(left)}</strong>, el {Math.round(left / income * 100)}% de lo que entró.</>
      : <>Salió {fmtMXN(-left)} más de lo que entró. Este mes es nuevo.</>)
  }
  if (topCat) lines.push(<>Donde más se fue: {topCat} ({fmtMXN(topVal)}).</>)
  if (withLimit.length) {
    lines.push(kept === withLimit.length
      ? <>Cumpliste todos tus presupuestos.</>
      : <>Te mantuviste en presupuesto en {kept} de {withLimit.length} categorías.</>)
  }

  return (
    <section aria-label={`Cierre de ${name}`} style={{ position: 'relative', background: 'var(--text)', color: 'var(--bg)', borderRadius: 14, padding: '18px 18px 16px', animation: 'fadeIn 0.3s' }}>
      <button onClick={onDismiss} aria-label="Cerrar resumen del mes" className="moki-icon-btn"
        style={{ position: 'absolute', top: 4, right: 4, color: 'rgba(251,245,234,0.7)' }}>
        <Icon d={ICONS.close} size={18} />
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <MokiMark size={40} ink="var(--sage)" bg="var(--text)" />
        <div>
          <div style={{ fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', color: 'var(--mint)', fontWeight: 600 }}>Cierre de mes</div>
          <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: '-0.5px' }}>{name} cerrado</div>
        </div>
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, lineHeight: 1.45, color: 'rgba(251,245,234,0.92)' }}>
        {lines.map((l, i) => (
          <li key={i} style={{ display: 'flex', gap: 8 }}>
            <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--gold)', marginTop: 7, flexShrink: 0 }} />
            <span>{l}</span>
          </li>
        ))}
      </ul>
      <button onClick={onSeeSummary}
        style={{ marginTop: 14, height: 40, padding: '0 14px', borderRadius: 10, border: 'none', background: 'var(--bg)', color: 'var(--text)', fontSize: 14, fontWeight: 700, fontFamily: 'var(--font)', display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
        Ver resumen de {name.toLowerCase()} <Icon d={ICONS.arrowRight} size={16} width={2.2} />
      </button>
    </section>
  )
}
