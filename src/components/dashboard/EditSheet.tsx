import { useEffect } from 'react'
import { Icon, ICONS, CATEGORY_ICONS } from '@/components/icons'
import { todayStr } from '@/lib/dates'

export type EditDraft = { id: string; description: string; amount: string; category: string; date: string }

type Props = {
  draft: EditDraft
  setDraft: (d: EditDraft) => void
  onClose: () => void
  onSave: () => void
  onDelete: () => void
  saving: boolean
  error: string
  categories: string[]
}

const fieldInput: React.CSSProperties = { height: 52, padding: '0 14px', fontSize: 16, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, minWidth: 0, width: '100%', outline: 'none' }

export default function EditSheet({ draft, setDraft, onClose, onSave, onDelete, saving, error, categories }: Props) {
  // Cerrar con Escape y bloquear el scroll de fondo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40 }}>
      <div onClick={onClose} aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(11,61,43,0.35)', animation: 'fadeBg 0.2s' }} />
      <form role="dialog" aria-modal="true" aria-labelledby="edit-title" onSubmit={e => { e.preventDefault(); onSave() }}
        style={{
          position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480,
          maxHeight: '88dvh', overflowY: 'auto', background: 'var(--surface)', borderRadius: '16px 16px 0 0',
          padding: '10px 20px calc(20px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: 16,
          animation: 'sheetUp 0.25s ease-out',
        }}>
        <div aria-hidden="true" style={{ width: 40, height: 4, borderRadius: 2, background: '#D8D0BF', alignSelf: 'center' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: -4 }}>
          <h2 id="edit-title" style={{ fontWeight: 700, fontSize: 20 }}>Editar gasto</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="moki-icon-btn" style={{ marginRight: -10, color: 'var(--muted)' }}>
            <Icon d={ICONS.close} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1.2, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="ed-amount" style={{ fontSize: 13, color: 'var(--muted)' }}>Monto</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: 14, fontSize: 22, fontWeight: 700, color: 'var(--muted)' }}>$</span>
              <input id="ed-amount" type="number" inputMode="decimal" min="0" step="any" value={draft.amount}
                onChange={e => setDraft({ ...draft, amount: e.target.value })}
                style={{ ...fieldInput, height: 56, paddingLeft: 32, fontSize: 24, fontWeight: 700 }} />
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="ed-date" style={{ fontSize: 13, color: 'var(--muted)' }}>Fecha</label>
            <input id="ed-date" type="date" max={todayStr()} value={draft.date}
              onChange={e => setDraft({ ...draft, date: e.target.value })}
              style={{ ...fieldInput, height: 56, padding: '0 10px', colorScheme: 'light' }} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="ed-desc" style={{ fontSize: 13, color: 'var(--muted)' }}>Descripción</label>
          <input id="ed-desc" value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} style={fieldInput} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span id="cat-label" style={{ fontSize: 13, color: 'var(--muted)' }}>Categoría</span>
          <div role="radiogroup" aria-labelledby="cat-label" className="no-scrollbar"
            style={{ display: 'grid', gridAutoFlow: 'column', gridTemplateRows: 'repeat(2, 44px)', gap: 8, overflowX: 'auto', margin: '0 -20px', padding: '0 20px' }}>
            {categories.map(name => {
              const on = draft.category === name
              return (
                <button key={name} type="button" role="radio" aria-checked={on} onClick={() => setDraft({ ...draft, category: name })}
                  style={{ height: 44, padding: '0 14px 0 10px', borderRadius: 12, border: `1px solid ${on ? 'var(--text)' : 'var(--border)'}`, background: on ? 'var(--text)' : 'var(--bg)', color: on ? 'var(--bg)' : 'var(--text)', fontSize: 14, fontFamily: 'var(--font)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', cursor: 'pointer' }}>
                  <Icon d={CATEGORY_ICONS[name] || CATEGORY_ICONS.Otros} size={18} />{name}
                </button>
              )
            })}
          </div>
        </div>

        {error && <div role="alert" style={{ fontSize: 14, color: 'var(--red)' }}>{error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
          <button type="submit" disabled={saving} className="moki-btn">{saving ? 'Guardando…' : 'Guardar cambios'}</button>
          <button type="button" onClick={onDelete} disabled={saving}
            style={{ height: 48, border: 'none', background: 'none', color: 'var(--red)', fontSize: 15, fontWeight: 500, fontFamily: 'var(--font)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
            <Icon d={ICONS.trash} size={18} />Eliminar gasto
          </button>
        </div>
      </form>
    </div>
  )
}
