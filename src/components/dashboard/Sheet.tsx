import { useEffect } from 'react'
import { Icon, ICONS, CATEGORY_ICONS } from '@/components/icons'

type Props = {
  title: string
  onClose: () => void
  /** Si se da, la hoja es un <form> y Enter la envía */
  onSubmit?: () => void
  children: React.ReactNode
}

/** Panel que sube desde abajo, con fondo, Escape para cerrar y scroll bloqueado */
export default function Sheet({ title, onClose, onSubmit, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  const style: React.CSSProperties = {
    position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480,
    maxHeight: '88dvh', overflowY: 'auto', background: 'var(--surface)', borderRadius: '16px 16px 0 0',
    padding: '10px 20px calc(20px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: 16,
    animation: 'sheetUp 0.25s ease-out',
  }
  const content = (
    <>
      <div aria-hidden="true" style={{ width: 40, height: 4, borderRadius: 2, background: '#D8D0BF', alignSelf: 'center' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: -4 }}>
        <h2 id="sheet-title" style={{ fontWeight: 700, fontSize: 20 }}>{title}</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="moki-icon-btn" style={{ marginRight: -10, color: 'var(--muted)' }}>
          <Icon d={ICONS.close} />
        </button>
      </div>
      {children}
    </>
  )

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40 }}>
      <div onClick={onClose} aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(11,61,43,0.35)', animation: 'fadeBg 0.2s' }} />
      {onSubmit
        ? <form role="dialog" aria-modal="true" aria-labelledby="sheet-title" onSubmit={e => { e.preventDefault(); onSubmit() }} style={style}>{content}</form>
        : <div role="dialog" aria-modal="true" aria-labelledby="sheet-title" style={style}>{content}</div>}
    </div>
  )
}

export const fieldInput: React.CSSProperties = { height: 52, padding: '0 14px', fontSize: 16, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, minWidth: 0, width: '100%', outline: 'none' }
export const fieldLabel: React.CSSProperties = { fontSize: 13, color: 'var(--muted)' }

/** Selector de categoría en dos filas con scroll horizontal */
export function CategoryPicker({ categories, value, onChange }: { categories: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Categoría" className="no-scrollbar"
      style={{ display: 'grid', gridAutoFlow: 'column', gridTemplateRows: 'repeat(2, 44px)', gap: 8, overflowX: 'auto', margin: '0 -20px', padding: '0 20px' }}>
      {categories.map(name => {
        const on = value === name
        return (
          <button key={name} type="button" role="radio" aria-checked={on} onClick={() => onChange(name)}
            style={{ height: 44, padding: '0 14px 0 10px', borderRadius: 12, border: `1px solid ${on ? 'var(--text)' : 'var(--border)'}`, background: on ? 'var(--text)' : 'var(--bg)', color: on ? 'var(--bg)' : 'var(--text)', fontSize: 14, fontFamily: 'var(--font)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', cursor: 'pointer' }}>
            <Icon d={CATEGORY_ICON(name)} size={18} />{name}
          </button>
        )
      })}
    </div>
  )
}

const CATEGORY_ICON = (name: string) => CATEGORY_ICONS[name] || CATEGORY_ICONS.Otros

/** Interruptor de dos opciones (Gasto / Ingreso) */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 10, padding: 3, gap: 3 }}>
      {options.map(o => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            style={{ flex: 1, height: 36, borderRadius: 8, border: 'none', background: on ? 'var(--surface)' : 'none', boxShadow: on ? '0 1px 2px rgba(11,61,43,0.12)' : 'none', color: on ? 'var(--text)' : 'var(--muted)', fontSize: 14, fontWeight: on ? 700 : 500, fontFamily: 'var(--font)', cursor: 'pointer' }}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
