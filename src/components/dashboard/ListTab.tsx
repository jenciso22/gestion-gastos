import type { Expense } from '@/types'
import { fmtMXN } from '@/types'
import { Icon, ICONS, CategoryIcon } from '@/components/icons'
import { dayLabel } from '@/lib/dates'
import MonthSwitcher from './MonthSwitcher'
import EmptyMoki from './EmptyMoki'

type Props = {
  month: string
  setMonth: (m: string) => void
  minMonth: string
  expenses: Expense[]           // ya filtrados por mes y ordenados
  onOpen: (e: Expense) => void
  payerName?: (e: Expense) => string | undefined
}

export default function ListTab({ month, setMonth, minMonth, expenses, onOpen, payerName }: Props) {
  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const groups: { day: string; items: Expense[]; total: number }[] = []
  for (const e of expenses) {
    const g = groups[groups.length - 1]
    if (g && g.day === e.expense_date) { g.items.push(e); g.total += e.amount }
    else groups.push({ day: e.expense_date, items: [e], total: e.amount })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 className="moki-h1">Gastos</h1>
      <MonthSwitcher month={month} setMonth={setMonth} minMonth={minMonth} />

      {expenses.length === 0 ? (
        <EmptyMoki title="Aquí no hay nada… todavía" text="Cuando registres un gasto de este mes, aparecerá aquí." />
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 2px', fontSize: 14, color: 'var(--muted)' }}>
            <span>{expenses.length} {expenses.length === 1 ? 'gasto' : 'gastos'}</span>
            <span>Total <span style={{ fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>{fmtMXN(total)}</span></span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {groups.map(g => (
              <section key={g.day}>
                <h2 className="moki-section-title" style={{ display: 'flex', justifyContent: 'space-between', padding: '0 2px 6px' }}>
                  <span>{dayLabel(g.day)}</span><span>{fmtMXN(g.total)}</span>
                </h2>
                <div className="moki-card" style={{ overflow: 'hidden' }}>
                  {g.items.map((e, i) => {
                    const payer = payerName?.(e)
                    return (
                      <button key={e.id} onClick={() => onOpen(e)} className="moki-row" aria-label={`Editar ${e.description}, ${fmtMXN(e.amount)}`}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', border: 'none', borderTop: i ? '1px solid #EFE9DC' : 'none', background: 'none', textAlign: 'left', fontFamily: 'var(--font)', color: 'var(--text)' }}>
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
