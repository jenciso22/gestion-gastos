import { Icon, ICONS } from '@/components/icons'
import { monthLabel, shiftMonth, currentMonthKey } from '@/lib/dates'

export default function MonthSwitcher({ month, setMonth, minMonth }: { month: string; setMonth: (m: string) => void; minMonth: string }) {
  const canPrev = month > minMonth
  const canNext = month < currentMonthKey()
  return (
    <div className="moki-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 2, borderRadius: 10 }}>
      <button className="moki-icon-btn" aria-label="Mes anterior" disabled={!canPrev} onClick={() => setMonth(shiftMonth(month, -1))}>
        <Icon d={ICONS.chevronLeft} />
      </button>
      <span aria-live="polite" style={{ fontSize: 15, fontWeight: 600 }}>{monthLabel(month)}</span>
      <button className="moki-icon-btn" aria-label="Mes siguiente" disabled={!canNext} onClick={() => setMonth(shiftMonth(month, 1))}>
        <Icon d={ICONS.chevronRight} />
      </button>
    </div>
  )
}
