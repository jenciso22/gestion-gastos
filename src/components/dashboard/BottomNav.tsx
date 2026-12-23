import { Icon, ICONS } from '@/components/icons'

export type Tab = 'add' | 'list' | 'summary' | 'budget' | 'settings'

const ITEMS: { tab: Tab; label: string; icon: string }[] = [
  { tab: 'list', label: 'Lista', icon: ICONS.list },
  { tab: 'summary', label: 'Resumen', icon: ICONS.chart },
  { tab: 'add', label: 'Agregar', icon: ICONS.plus },
  { tab: 'budget', label: 'Presupuesto', icon: ICONS.target },
  { tab: 'settings', label: 'Ajustes', icon: ICONS.user },
]

export default function BottomNav({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav aria-label="Principal" style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, zIndex: 20,
      padding: '8px 12px calc(12px + env(safe-area-inset-bottom))', background: 'rgba(251,245,234,0.96)',
      backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderTop: '1px solid var(--border)',
      display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', alignItems: 'center',
    }}>
      {ITEMS.map(it => {
        const active = tab === it.tab
        if (it.tab === 'add') return (
          <button key={it.tab} onClick={() => onChange('add')} aria-label="Agregar gasto" aria-current={active ? 'page' : undefined}
            style={{ justifySelf: 'center', width: 52, height: 52, borderRadius: 12, border: 'none', background: 'var(--accent)', color: 'var(--on-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: active ? '0 0 0 3px var(--bg), 0 0 0 5px var(--sage)' : 'none' }}>
            <Icon d={it.icon} size={24} width={2.2} />
          </button>
        )
        return (
          <button key={it.tab} onClick={() => onChange(it.tab)} aria-current={active ? 'page' : undefined}
            style={{ height: 52, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, fontSize: 11, fontFamily: 'var(--font)', fontWeight: active ? 700 : 500, color: active ? 'var(--text)' : '#6B7A71' }}>
            <Icon d={it.icon} size={22} width={active ? 2.2 : 1.9} />{it.label}
          </button>
        )
      })}
    </nav>
  )
}
