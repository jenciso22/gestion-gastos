import { useState } from 'react'
import type { Recurring } from '@/types'
import { fmtMXN, classifyExpense } from '@/types'
import { Icon, ICONS, CategoryIcon } from '@/components/icons'
import { byDay } from '@/lib/recurring'
import Sheet, { fieldInput, fieldLabel, CategoryPicker, Segmented } from './Sheet'

export type RecurringDraft = {
  id: string | null
  kind: 'expense' | 'income'
  description: string
  amount: string
  category: string
  day: string
}

type Props = {
  items: Recurring[]
  categories: string[]
  onClose: () => void
  onSave: (d: RecurringDraft) => Promise<string | null>   // devuelve un error o null
  onDelete: (id: string) => Promise<string | null>
}

const empty = (): RecurringDraft => ({ id: null, kind: 'expense', description: '', amount: '', category: '', day: String(new Date().getDate()) })

export default function RecurringSheet({ items, categories, onClose, onSave, onDelete }: Props) {
  const [draft, setDraft] = useState<RecurringDraft | null>(items.length ? null : empty())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function open(r: Recurring) {
    setError('')
    setDraft({ id: r.id, kind: r.kind, description: r.description, amount: String(r.amount), category: r.category || 'Otros', day: String(r.day_of_month) })
  }

  async function submit() {
    if (!draft || saving) return
    const amount = Number(draft.amount), day = Number(draft.day)
    if (!draft.description.trim() || !(amount > 0) || !(day >= 1 && day <= 31)) {
      setError('Revisa la descripción, el monto y el día (1 a 31).'); return
    }
    const category = draft.kind === 'income' ? '' : (draft.category || classifyExpense(draft.description).name)
    setSaving(true); setError('')
    const err = await onSave({ ...draft, category })
    setSaving(false)
    if (err) setError(err); else setDraft(null)
  }

  async function remove() {
    if (!draft?.id || saving || !confirm(`¿Quitar «${draft.description}» de tus pagos fijos?`)) return
    setSaving(true)
    const err = await onDelete(draft.id)
    setSaving(false)
    if (err) setError(err); else setDraft(null)
  }

  // Lista
  if (!draft) {
    const sorted = [...items].sort(byDay)
    return (
      <Sheet title="Pagos fijos" onClose={onClose}>
        <p style={{ fontSize: 14, lineHeight: 1.45, color: '#3E4F46', marginTop: -6 }}>
          Lo que se repite cada mes. Cuando llegue el día, Moki te lo recuerda en el inicio para registrarlo con un toque.
        </p>
        <div className="moki-card" style={{ overflow: 'hidden' }}>
          {sorted.map((r, i) => (
            <button key={r.id} onClick={() => open(r)} className="moki-row" aria-label={`Editar ${r.description}`}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', border: 'none', borderTop: i ? '1px solid #EFE9DC' : 'none', background: 'none', textAlign: 'left', fontFamily: 'var(--font)', color: 'var(--text)' }}>
              {r.kind === 'income'
                ? <span style={{ width: 38, height: 38, borderRadius: 8, background: 'var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon d={ICONS.income} size={18} /></span>
                : <CategoryIcon name={r.category || 'Otros'} />}
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.description}</span>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>Cada mes, día {r.day_of_month}{r.kind === 'income' ? ' · Ingreso' : ''}</span>
              </span>
              <span style={{ fontWeight: 700, fontSize: 15, color: r.kind === 'income' ? 'var(--green)' : undefined }}>{r.kind === 'income' ? '+' : ''}{fmtMXN(r.amount)}</span>
            </button>
          ))}
        </div>
        <button onClick={() => { setError(''); setDraft(empty()) }} className="moki-btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon d={ICONS.plus} size={18} width={2.2} />Agregar pago fijo
        </button>
      </Sheet>
    )
  }

  // Formulario
  const isIncome = draft.kind === 'income'
  const autoCat = draft.description.trim() ? classifyExpense(draft.description).name : ''
  return (
    <Sheet title={draft.id ? 'Editar pago fijo' : 'Nuevo pago fijo'} onClose={items.length ? () => setDraft(null) : onClose} onSubmit={submit}>
      <Segmented label="Tipo" value={draft.kind} onChange={kind => setDraft({ ...draft, kind })}
        options={[{ value: 'expense', label: 'Gasto' }, { value: 'income', label: 'Ingreso' }]} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label htmlFor="rc-desc" style={fieldLabel}>Descripción</label>
        <input id="rc-desc" value={draft.description} placeholder={isIncome ? 'ej: Sueldo' : 'ej: Renta, Netflix, Gimnasio'}
          onChange={e => setDraft({ ...draft, description: e.target.value })} style={fieldInput} />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1.3, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="rc-amount" style={fieldLabel}>Monto</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: 13, fontSize: 20, fontWeight: 700, color: 'var(--muted)' }}>$</span>
            <input id="rc-amount" type="number" inputMode="decimal" min="0" step="any" value={draft.amount}
              onChange={e => setDraft({ ...draft, amount: e.target.value })}
              style={{ ...fieldInput, paddingLeft: 30, fontSize: 20, fontWeight: 700 }} />
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="rc-day" style={fieldLabel}>Día del mes</label>
          <input id="rc-day" type="number" inputMode="numeric" min="1" max="31" value={draft.day}
            onChange={e => setDraft({ ...draft, day: e.target.value })} style={{ ...fieldInput, fontSize: 20, fontWeight: 700 }} />
        </div>
      </div>

      {!isIncome && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={fieldLabel}>Categoría</span>
          <CategoryPicker categories={categories} value={draft.category || autoCat} onChange={c => setDraft({ ...draft, category: c })} />
        </div>
      )}

      {error && <div role="alert" style={{ fontSize: 14, color: 'var(--red)' }}>{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
        <button type="submit" disabled={saving} className="moki-btn">{saving ? 'Guardando…' : 'Guardar'}</button>
        {draft.id && (
          <button type="button" onClick={remove} disabled={saving}
            style={{ height: 48, border: 'none', background: 'none', color: 'var(--red)', fontSize: 15, fontWeight: 500, fontFamily: 'var(--font)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}>
            <Icon d={ICONS.trash} size={18} />Quitar pago fijo
          </button>
        )}
      </div>
    </Sheet>
  )
}
