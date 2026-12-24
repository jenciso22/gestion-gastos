import { Icon, ICONS } from '@/components/icons'
import { todayStr } from '@/lib/dates'
import { ruleKeyword } from '@/types'
import Sheet, { fieldInput, fieldLabel, CategoryPicker } from './Sheet'

export type EditDraft = {
  kind: 'expense' | 'income'
  id: string
  description: string
  amount: string
  category: string
  /** Categoría con la que se abrió: si cambia, Moki la aprende */
  origCategory: string
  date: string
}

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

export default function EditSheet({ draft, setDraft, onClose, onSave, onDelete, saving, error, categories }: Props) {
  const isIncome = draft.kind === 'income'
  const keyword = ruleKeyword(draft.description)
  const willLearn = !isIncome && draft.category !== draft.origCategory && keyword.length >= 2

  return (
    <Sheet title={isIncome ? 'Editar ingreso' : 'Editar gasto'} onClose={onClose} onSubmit={onSave}>
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1.2, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="ed-amount" style={fieldLabel}>Monto</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: 14, fontSize: 22, fontWeight: 700, color: 'var(--muted)' }}>$</span>
            <input id="ed-amount" type="number" inputMode="decimal" min="0" step="any" value={draft.amount}
              onChange={e => setDraft({ ...draft, amount: e.target.value })}
              style={{ ...fieldInput, height: 56, paddingLeft: 32, fontSize: 24, fontWeight: 700, color: isIncome ? 'var(--green)' : undefined }} />
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="ed-date" style={fieldLabel}>Fecha</label>
          <input id="ed-date" type="date" max={todayStr()} value={draft.date}
            onChange={e => setDraft({ ...draft, date: e.target.value })}
            style={{ ...fieldInput, height: 56, padding: '0 10px', colorScheme: 'light' }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label htmlFor="ed-desc" style={fieldLabel}>Descripción</label>
        <input id="ed-desc" value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} style={fieldInput} />
      </div>

      {!isIncome && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={fieldLabel}>Categoría</span>
          <CategoryPicker categories={categories} value={draft.category} onChange={c => setDraft({ ...draft, category: c })} />
          {willLearn && (
            <div role="status" style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, lineHeight: 1.4, color: '#3E4F46', background: 'var(--bg)', borderRadius: 10, padding: '10px 12px' }}>
              <span style={{ color: 'var(--sage)', marginTop: 1 }}><Icon d={ICONS.sparkle} size={16} /></span>
              <span>Moki recordará que <strong style={{ color: 'var(--text)' }}>«{keyword}»</strong> va en {draft.category}.</span>
            </div>
          )}
        </div>
      )}

      {error && <div role="alert" style={{ fontSize: 14, color: 'var(--red)' }}>{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
        <button type="submit" disabled={saving} className="moki-btn">{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        <button type="button" onClick={onDelete} disabled={saving}
          style={{ height: 48, border: 'none', background: 'none', color: 'var(--red)', fontSize: 15, fontWeight: 500, fontFamily: 'var(--font)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
          <Icon d={ICONS.trash} size={18} />{isIncome ? 'Eliminar ingreso' : 'Eliminar gasto'}
        </button>
      </div>
    </Sheet>
  )
}
