'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { classifyExpense, parseAmount, fmtMXN, CATEGORIES, generateInviteCode } from '@/types'
import type { Expense, Profile, Couple, Budget } from '@/types'

type Tab = 'add' | 'list' | 'dash' | 'budget' | 'config'
type State = 'loading' | 'ready' | 'noauth'
type EditDraft = { id: string; description: string; amount: string; category: string; date: string }

const ALL_CATEGORIES = [...CATEGORIES.map(c => ({ name: c.name, emoji: c.emoji })), { name: 'Otros', emoji: '💰' }]

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Parsea 'YYYY-MM-DD' como fecha local (evita el desfase de zona horaria de new Date(str))
function fmtDate(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-MX')
}

function sortExpenses(list: Expense[]) {
  return [...list].sort((a, b) =>
    b.expense_date.localeCompare(a.expense_date) || (b.created_at || '').localeCompare(a.created_at || ''))
}

export default function Dashboard() {
  const [state, setState] = useState<State>('loading')
  const [tab, setTab] = useState<Tab>('add')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [couple, setCouple] = useState<Couple | null>(null)
  const [partnerProfile, setPartnerProfile] = useState<Profile | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [resultMsg, setResultMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [selectedMonth, setSelectedMonth] = useState<string>('')
  const [inviteCode, setInviteCode] = useState('')
  const [joiningCode, setJoiningCode] = useState('')
  const [joinMsg, setJoinMsg] = useState('')
  const [budgetEdit, setBudgetEdit] = useState<Record<string, string>>({})
  const [budgetMsg, setBudgetMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [expenseDate, setExpenseDate] = useState(todayStr)
  const [editing, setEditing] = useState<EditDraft | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const currentMonthKey = `${currentYear}-${String(currentMonth).padStart(2,'0')}`
  
  const loadData = useCallback(async (userId: string) => {
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (!prof) { setState('noauth'); return }
    setProfile(prof)

    let { data: coupleData } = await supabase.from('couples').select('*')
      .or(`user_a.eq.${userId},user_b.eq.${userId}`).maybeSingle()
    if (!coupleData) {
      // Sin pareja: crear una individual para poder registrar gastos y tener código de invitación
      const { data: created } = await supabase.from('couples')
        .insert({ user_a: userId, invite_code: generateInviteCode() })
        .select().single()
      coupleData = created
    }
    setCouple(coupleData)

    if (coupleData) {
      setInviteCode(coupleData.invite_code)
      const partnerId = coupleData.user_a === userId ? coupleData.user_b : coupleData.user_a
      if (partnerId) {
        const { data: partner } = await supabase.from('profiles').select('*').eq('id', partnerId).single()
        setPartnerProfile(partner)
      }
      const { data: expData } = await supabase.from('expenses').select('*')
        .eq('couple_id', coupleData.id).order('expense_date', { ascending: false })
      setExpenses(expData || [])

      const { data: budgetData } = await supabase.from('budgets').select('*')
        .eq('couple_id', coupleData.id)
        .eq('month', currentMonth)
        .eq('year', currentYear)
      setBudgets(budgetData || [])
    }
    setState('ready')
  }, [currentMonth, currentYear])

  useEffect(() => {
    const now = new Date()
    setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || (!session && event === 'INITIAL_SESSION')) {
        setState('noauth')
      } else if (session?.user) {
        loadData(session.user.id)
      }
    })
    return () => subscription.unsubscribe()
  }, [loadData])

  async function addExpense() {
    if (loading || !input.trim() || !profile || !couple) return
    const parsed = parseAmount(input)
    if (!parsed) { setResultMsg({ type: 'err', text: 'No encontré el monto. Ej: "800 mercado walmart"' }); return }
    const cat = classifyExpense(parsed.desc || input)
    const words = (parsed.desc || input).trim().split(' ')
    const description = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    const merchant = words[words.length - 1] || ''
    setLoading(true)
    setResultMsg(null)
    const { data, error } = await supabase.from('expenses').insert({
      user_id: profile.id, couple_id: couple.id, description,
      amount: parsed.amount, category: cat.name, emoji: cat.emoji,
      merchant, paid_by: profile.name,
      expense_date: expenseDate || todayStr(),
    }).select().single()
    if (error) {
      setResultMsg({ type: 'err', text: 'Error al guardar.' })
    } else {
      setInput('')
      setExpenses(prev => sortExpenses([data, ...prev]))
      const when = data.expense_date !== todayStr() ? ` (${fmtDate(data.expense_date)})` : ''
      setResultMsg({ type: 'ok', text: `${cat.emoji} $${parsed.amount.toLocaleString('es-MX')} — ${description} guardado${when}` })
      setExpenseDate(todayStr())
    }
    setLoading(false)
  }

  function startEdit(e: Expense) {
    setEditing({ id: e.id, description: e.description, amount: String(e.amount), category: e.category, date: e.expense_date })
  }

  async function saveEdit() {
    if (!editing || !couple || editSaving) return
    const amount = Number(editing.amount)
    if (!editing.description.trim() || !amount || amount <= 0 || !editing.date) {
      alert('Revisa la descripción, el monto y la fecha')
      return
    }
    const cat = ALL_CATEGORIES.find(c => c.name === editing.category) || ALL_CATEGORIES[ALL_CATEGORIES.length - 1]
    setEditSaving(true)
    const { data, error } = await supabase.from('expenses').update({
      description: editing.description.trim(), amount, category: cat.name, emoji: cat.emoji, expense_date: editing.date,
    }).eq('id', editing.id).eq('couple_id', couple.id).select().single()
    setEditSaving(false)
    if (error || !data) { alert('Error al guardar los cambios'); return }
    setExpenses(prev => sortExpenses(prev.map(x => x.id === data.id ? data : x)))
    setEditing(null)
  }

  async function deleteExpense(id: string) {
    if (!couple) return
    const { error } = await supabase.from('expenses').delete().eq('id', id).eq('couple_id', couple.id)
    if (error) {
      alert('Error al borrar el gasto')
    } else {
      setExpenses(prev => prev.filter(e => e.id !== id))
    }
  }

  async function saveBudgets() {
    if (!profile || !couple) return
    setBudgetMsg(null)
    const upserts = Object.entries(budgetEdit)
      .filter(([_, val]) => val !== '' && !isNaN(Number(val)) && Number(val) > 0)
      .map(([category, amount]) => ({
        couple_id: couple.id,
        user_id: profile.id,
        category,
        amount: Number(amount),
        month: currentMonth,
        year: currentYear,
      }))
    const toDelete = Object.entries(budgetEdit)
      .filter(([category, val]) => val.trim() === '' && budgets.some(b => b.category === category))
      .map(([category]) => category)
    if (!upserts.length && !toDelete.length) {
      setBudgetMsg({ type: 'ok', text: 'Sin cambios para guardar' })
      return
    }
    let error: { message: string } | null = null
    if (upserts.length) {
      ({ error } = await supabase.from('budgets').upsert(upserts, {
        onConflict: 'couple_id,category,month,year'
      }))
    }
    if (!error && toDelete.length) {
      ({ error } = await supabase.from('budgets').delete()
        .eq('couple_id', couple.id).eq('month', currentMonth).eq('year', currentYear)
        .in('category', toDelete))
    }
    if (error) {
      setBudgetMsg({ type: 'err', text: 'Error al guardar presupuestos' })
    } else {
      const { data } = await supabase.from('budgets').select('*')
        .eq('couple_id', couple.id).eq('month', currentMonth).eq('year', currentYear)
      setBudgets(data || [])
      setBudgetEdit({})
      setBudgetMsg({ type: 'ok', text: '✅ Presupuestos guardados' })
      setTimeout(() => setBudgetMsg(null), 3000)
    }
  }

  async function joinCouple() {
    if (!joiningCode.trim() || !profile) return
    const { data: targetCouple } = await supabase.from('couples').select('*')
      .eq('invite_code', joiningCode.toUpperCase()).single()
    if (!targetCouple) { setJoinMsg('Código no encontrado'); return }
    if (targetCouple.user_b) { setJoinMsg('Esta pareja ya está completa'); return }
    if (targetCouple.user_a === profile.id) { setJoinMsg('No puedes unirte a tu propio código'); return }
    if (couple && expenses.length > 0 &&
      !confirm(`Tus ${expenses.length} gastos actuales se moverán a la pareja nueva. ¿Continuar?`)) return

    // Solo se une si user_b sigue vacío (evita que dos personas usen el mismo código a la vez)
    const { data: joined, error } = await supabase.from('couples')
      .update({ user_b: profile.id })
      .eq('id', targetCouple.id).is('user_b', null)
      .select()
    if (error) { setJoinMsg('Error al unirse'); return }
    if (!joined?.length) { setJoinMsg('Esta pareja ya está completa'); return }

    if (couple && couple.id !== targetCouple.id) {
      // Mover los gastos a la pareja nueva antes de borrar la anterior
      const { error: moveErr } = await supabase.from('expenses')
        .update({ couple_id: targetCouple.id }).eq('couple_id', couple.id)
      if (moveErr) { setJoinMsg('Vinculados, pero no se pudieron mover tus gastos anteriores'); return }
      await supabase.from('budgets').delete().eq('couple_id', couple.id)
      const { error: delErr } = await supabase.from('couples').delete().eq('id', couple.id)
      if (delErr) { setJoinMsg('Vinculados, pero no se pudo borrar tu pareja anterior'); return }
    }
    setJoinMsg('¡Vinculados! 🎉')
    setTimeout(() => loadData(profile.id), 1000)
  }

  async function signOut() {
    await supabase.auth.signOut()
    setState('noauth')
  }

  if (state === 'noauth') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '32px' }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', marginBottom: '8px' }}>
        Gestión de <span style={{ color: 'var(--accent)' }}>Gastos</span>
      </div>
      <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '32px' }}>Tu sesión expiró</div>
      <a href="/auth" style={{ padding: '13px 32px', fontSize: '15px', fontWeight: 700, fontFamily: 'Syne, sans-serif', background: 'var(--accent)', color: '#0e0e0e', borderRadius: '8px', textDecoration: 'none' }}>
        Iniciar sesión
      </a>
    </div>
  )

  if (state === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800, color: 'var(--accent)', marginBottom: '8px' }}>Gestión de Gastos</div>
        <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Cargando...</div>
      </div>
    </div>
  )

  const partnerName = partnerProfile?.name || 'Sin pareja aún'
  const hasPartner = !!couple?.user_b

  const monthExpenses = expenses.filter(e => {
    const parts = e.expense_date.split('-')
    const key = `${parts[0]}-${parts[1]}`
    return key === selectedMonth
  })
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0)
  const isMine = (e: Expense) => e.user_id === profile?.id
  const payerName = (e: Expense) =>
    isMine(e) ? profile?.name : (partnerProfile && e.user_id === partnerProfile.id ? partnerProfile.name : e.paid_by)
  const myTotal = monthExpenses.filter(isMine).reduce((s, e) => s + e.amount, 0)
  const partnerTotal = total - myTotal
  const cats: Record<string, number> = {}
  monthExpenses.forEach(e => { cats[e.category] = (cats[e.category] || 0) + e.amount })
  const sortedCats = Object.entries(cats).sort((a, b) => b[1] - a[1])
  const maxCat = sortedCats[0]?.[1] || 1
  const availableMonths = [...new Set([
    currentMonthKey,
    ...expenses.map(e => {
      const parts = e.expense_date.split('-')
      return `${parts[0]}-${parts[1]}`
    })
  ])].sort().reverse()
  function monthLabel(key: string) {
    const [y, m] = key.split('-')
    return new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleString('es-MX', { month: 'long', year: 'numeric' })
  }
  const recentExpenses = [...expenses].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')).slice(0, 5)

  const monthSelect = (
    <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
      style={{ flex: 1, padding: '10px 14px', fontSize: '14px', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }}>
      {availableMonths.map(k => <option key={k} value={k}>{monthLabel(k)}</option>)}
      {!availableMonths.includes(selectedMonth) && selectedMonth && (
        <option value={selectedMonth}>{monthLabel(selectedMonth)}</option>
      )}
    </select>
  )

  // Budget helpers
  const isCurrentMonth = selectedMonth === currentMonthKey
  const getBudget = (cat: string) => budgets.find(b => b.category === cat)?.amount || 0
  const getSpent = (cat: string) => expenses.filter(e => e.expense_date.startsWith(currentMonthKey)).filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0)

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '4px' }}>Finance Tracker</div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '26px', fontWeight: 800, letterSpacing: '-1px' }}>
          Gestión de <span style={{ color: 'var(--accent)' }}>Gastos</span>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
          {profile?.name}{hasPartner ? ` & ${partnerName}` : ' · Modo individual'}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', background: 'rgba(74,222,128,0.12)', color: 'var(--green)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: '20px', padding: '3px 10px', marginTop: '8px' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }}></div>
          {expenses.length} gastos sincronizados
        </div>
      </div>

      <div style={{ display: 'flex', gap: '3px', padding: '16px 24px 0', overflowX: 'auto' }}>
        {(['add', 'list', 'dash', 'budget', 'config'] as Tab[]).map((t, i) => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: '0 0 auto', padding: '9px 10px', fontSize: '12px', fontWeight: 500,
            textAlign: 'center', cursor: 'pointer', borderRadius: '8px',
            border: `1px solid ${tab === t ? 'var(--border)' : 'transparent'}`,
            color: tab === t ? 'var(--text)' : 'var(--muted)',
            background: tab === t ? 'var(--surface2)' : 'none',
            fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap'
          }}>
            {['+ Agregar', 'Lista', 'Dashboard', 'Presupuesto', 'Config'][i]}
          </button>
        ))}
      </div>

      {/* ADD TAB */}
      {tab === 'add' && (
        <div style={{ padding: '20px 24px 40px' }}>
          <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '10px' }}>
            Escribe monto y descripción: <strong style={{ color: 'var(--text)' }}>800 mercado walmart</strong>
          </p>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addExpense()}
              placeholder="ej: 1200 gasolina pemex"
              style={{ flex: 1, padding: '13px 16px', fontSize: '16px', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
            <button onClick={addExpense} disabled={loading}
              style={{ padding: '13px 18px', fontSize: '14px', fontWeight: 700, fontFamily: 'Syne, sans-serif', background: 'var(--accent)', color: '#0e0e0e', border: 'none', borderRadius: '8px', cursor: 'pointer', opacity: loading ? 0.5 : 1 }}>
              Agregar
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <label htmlFor="expense-date" style={{ fontSize: '12px', color: 'var(--muted)' }}>Fecha:</label>
            <input id="expense-date" type="date" value={expenseDate} max={todayStr()}
              onChange={e => setExpenseDate(e.target.value)}
              style={{ ...inputStyle, padding: '8px 10px', fontSize: '14px', colorScheme: 'dark' }} />
            {expenseDate !== todayStr() && (
              <button onClick={() => setExpenseDate(todayStr())}
                style={{ padding: '6px 10px', fontSize: '12px', background: 'none', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer' }}>
                Hoy
              </button>
            )}
          </div>
          {resultMsg && (
            <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '10px',
              background: resultMsg.type === 'ok' ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)',
              color: resultMsg.type === 'ok' ? 'var(--green)' : 'var(--red)',
              border: `1px solid ${resultMsg.type === 'ok' ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}` }}>
              {resultMsg.text}
            </div>
          )}
          {recentExpenses.map(e => (
            <div key={e.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '22px' }}>{e.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{e.description}</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{fmtDate(e.expense_date)} · {e.category}{hasPartner ? ` · ${payerName(e)}` : ''}</div>
              </div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '15px', fontWeight: 700 }}>{fmtMXN(e.amount)}</div>
            </div>
          ))}
        </div>
      )}

      {/* LIST TAB */}
      {tab === 'list' && (
        <div style={{ padding: '20px 24px 40px' }}>
          <div style={{ display: 'flex', marginBottom: '10px' }}>{monthSelect}</div>
          {monthExpenses.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--muted)', marginBottom: '12px', padding: '0 2px' }}>
              <span>{monthExpenses.length} gastos</span>
              <span>Total: <strong style={{ color: 'var(--text)', fontFamily: 'Syne, sans-serif' }}>{fmtMXN(total)}</strong></span>
            </div>
          )}
          {monthExpenses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🧾</div>
              <div>Sin gastos este mes</div>
            </div>
          ) : monthExpenses.map(e => editing?.id === e.id ? (
            <div key={e.id} style={{ background: 'var(--surface)', border: '1px solid var(--accent)', borderRadius: '12px', padding: '12px 14px', marginBottom: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input value={editing.description} onChange={ev => setEditing({ ...editing, description: ev.target.value })}
                placeholder="Descripción" style={inputStyle} />
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="number" inputMode="decimal" value={editing.amount} onChange={ev => setEditing({ ...editing, amount: ev.target.value })}
                  placeholder="Monto" style={{ ...inputStyle, flex: 1, minWidth: 0 }} />
                <input type="date" value={editing.date} max={todayStr()} onChange={ev => setEditing({ ...editing, date: ev.target.value })}
                  style={{ ...inputStyle, flex: 1, minWidth: 0, colorScheme: 'dark' }} />
              </div>
              <select value={editing.category} onChange={ev => setEditing({ ...editing, category: ev.target.value })} style={inputStyle}>
                {ALL_CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
              </select>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => setEditing(null)}
                  style={{ flex: 1, padding: '10px', fontSize: '13px', background: 'none', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer' }}>
                  Cancelar
                </button>
                <button onClick={saveEdit} disabled={editSaving}
                  style={{ flex: 1, padding: '10px', fontSize: '13px', fontWeight: 700, fontFamily: 'Syne, sans-serif', background: 'var(--accent)', color: '#0e0e0e', border: 'none', borderRadius: '8px', cursor: 'pointer', opacity: editSaving ? 0.5 : 1 }}>
                  Guardar
                </button>
              </div>
            </div>
          ) : (
            <div key={e.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '22px' }}>{e.emoji}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.description}</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>{fmtDate(e.expense_date)} · {e.category}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '15px', fontWeight: 700 }}>{fmtMXN(e.amount)}</div>
                  {hasPartner && (
                    <div style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', marginTop: '3px', display: 'inline-block',
                      background: isMine(e) ? 'rgba(96,165,250,0.12)' : 'rgba(74,222,128,0.12)',
                      color: isMine(e) ? 'var(--blue)' : 'var(--green)' }}>
                      {payerName(e)}
                    </div>
                  )}
                </div>
                <button onClick={() => startEdit(e)} aria-label={`Editar ${e.description}`}
                  style={{ ...iconBtnStyle, background: 'rgba(96,165,250,0.1)', color: 'var(--blue)' }}>
                  ✎
                </button>
                <button onClick={() => {
                  if (confirm(`¿Borrar "${e.description}"?`)) deleteExpense(e.id)
                }} aria-label={`Borrar ${e.description}`}
                  style={{ ...iconBtnStyle, background: 'rgba(248,113,113,0.1)', color: 'var(--red)' }}>
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DASHBOARD TAB */}
      {tab === 'dash' && (
        <div style={{ padding: '20px 24px 40px' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            {monthSelect}
            <button onClick={() => profile && loadData(profile.id)} style={{ padding: '10px 14px', fontSize: '12px', background: 'var(--surface)', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer' }}>↻</button>
          </div>
          {monthExpenses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>📊</div>
              <div>Sin gastos este mes</div>
            </div>
          ) : (
            <>
              <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', marginBottom: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }}>Total — {monthLabel(selectedMonth)}</div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '40px', fontWeight: 800, letterSpacing: '-2px', color: 'var(--accent)' }}>{fmtMXN(total)}</div>
                <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>{monthExpenses.length} transacciones</div>
              </div>
              {hasPartner && <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                <div style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--blue)', marginBottom: '6px', textTransform: 'uppercase' }}>👤 {profile?.name}</div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '20px', fontWeight: 700 }}>{fmtMXN(myTotal)}</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '3px' }}>{total > 0 ? Math.round(myTotal / total * 100) : 0}%</div>
                </div>
                <div style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--green)', marginBottom: '6px', textTransform: 'uppercase' }}>👤 {partnerName}</div>
                  <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '20px', fontWeight: 700 }}>{fmtMXN(partnerTotal)}</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '3px' }}>{total > 0 ? Math.round(partnerTotal / total * 100) : 0}%</div>
                </div>
              </div>}
              <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '10px' }}>Por categoría</div>
              {sortedCats.map(([cat, val]) => {
                const budget = isCurrentMonth ? getBudget(cat) : 0
                const pct = budget > 0 ? Math.min(Math.round(val / budget * 100), 100) : 0
                const over = budget > 0 && val > budget
                return (
                  <div key={cat} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px' }}>{cat}</span>
                      <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '13px', fontWeight: 600, color: over ? 'var(--red)' : 'var(--text)' }}>
                        {fmtMXN(val)}{budget > 0 ? ` / ${fmtMXN(budget)}` : ''}
                      </span>
                    </div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px' }}>
                      <div style={{ height: '4px', borderRadius: '2px', width: budget > 0 ? `${pct}%` : `${Math.round(val / maxCat * 100)}%`, background: over ? 'var(--red)' : 'var(--accent)', transition: 'width 0.4s' }}></div>
                    </div>
                    {over && <div style={{ fontSize: '11px', color: 'var(--red)', marginTop: '2px' }}>⚠️ Te pasaste por {fmtMXN(val - budget)}</div>}
                  </div>
                )
              })}
            </>
          )}
        </div>
      )}

      {/* BUDGET TAB */}
      {tab === 'budget' && (
        <div style={{ padding: '20px 24px 40px' }}>
          <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '16px' }}>
            Define cuánto pueden gastar por categoría este mes. La app te avisará cuando se pasen.
          </div>
          {CATEGORIES.map(cat => {
            const current = getBudget(cat.name)
            const spent = getSpent(cat.name)
            const val = budgetEdit[cat.name] ?? (current > 0 ? String(current) : '')
            const budgetAmt = Number(val) || 0
            const over = budgetAmt > 0 && spent > budgetAmt
            return (
              <div key={cat.name} style={{ background: 'var(--surface)', border: `1px solid ${over ? 'rgba(248,113,113,0.3)' : 'var(--border)'}`, borderRadius: '12px', padding: '12px 14px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '20px' }}>{cat.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 500 }}>{cat.name}</div>
                    <div style={{ fontSize: '11px', color: over ? 'var(--red)' : 'var(--muted)', marginTop: '2px' }}>
                      Gastado: {fmtMXN(spent)}{budgetAmt > 0 ? ` de ${fmtMXN(budgetAmt)}` : ''}
                      {over && ' ⚠️'}
                    </div>
                  </div>
                  <input
                    type="number" placeholder="Sin límite"
                    value={val}
                    onChange={e => setBudgetEdit(prev => ({ ...prev, [cat.name]: e.target.value }))}
                    style={{ width: '100px', padding: '8px 10px', fontSize: '14px', fontFamily: 'Syne, sans-serif', background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none', textAlign: 'right' }}
                  />
                </div>
              </div>
            )
          })}
          <button onClick={saveBudgets}
            style={{ width: '100%', marginTop: '8px', padding: '13px', fontSize: '15px', fontWeight: 700, fontFamily: 'Syne, sans-serif', background: 'var(--accent)', color: '#0e0e0e', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
            Guardar presupuestos
          </button>
          {budgetMsg && <div style={{ textAlign: 'center', fontSize: '13px', color: budgetMsg.type === 'ok' ? 'var(--green)' : 'var(--red)', marginTop: '10px' }}>{budgetMsg.text}</div>}
        </div>
      )}

      {/* CONFIG TAB */}
      {tab === 'config' && (
        <div style={{ padding: '20px 24px 40px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={cardStyle}>
            <div style={cfgLabelStyle}>Mi cuenta</div>
            <div style={{ fontSize: '15px', fontWeight: 500 }}>{profile?.name}</div>
            <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '2px' }}>{profile?.email}</div>
          </div>
          <div style={cardStyle}>
            <div style={cfgLabelStyle}>Pareja</div>
            {hasPartner ? (
              <div>
                <div style={{ fontSize: '15px', fontWeight: 500 }}>{partnerProfile?.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--green)', marginTop: '4px' }}>✅ Vinculados</div>
              </div>
            ) : (
              <>
                <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '12px' }}>Aún no tienes pareja vinculada.</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>Tu código de invitación:</div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800, letterSpacing: '4px', color: 'var(--accent)', marginBottom: '14px' }}>{inviteCode}</div>
                <div style={{ height: '1px', background: 'var(--border)', margin: '12px 0' }}></div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>¿Tienes un código? Únetelo:</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input value={joiningCode} onChange={e => setJoiningCode(e.target.value.toUpperCase())}
                    placeholder="ABC123" maxLength={6}
                    style={{ flex: 1, padding: '10px 13px', fontSize: '16px', letterSpacing: '3px', fontFamily: 'Syne, sans-serif', background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }} />
                  <button onClick={joinCouple}
                    style={{ padding: '10px 16px', fontSize: '13px', fontWeight: 600, background: 'var(--accent)', color: '#0e0e0e', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                    Unirme
                  </button>
                </div>
                {joinMsg && <div style={{ fontSize: '13px', color: joinMsg.includes('🎉') ? 'var(--green)' : 'var(--red)', marginTop: '8px' }}>{joinMsg}</div>}
              </>
            )}
          </div>
          <button onClick={signOut}
            style={{ padding: '12px', fontSize: '14px', fontWeight: 600, fontFamily: 'Syne, sans-serif', background: 'rgba(248,113,113,0.1)', color: 'var(--red)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: '8px', cursor: 'pointer' }}>
            Cerrar sesión
          </button>
        </div>
      )}
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  )
}

const inputStyle: React.CSSProperties = { padding: '10px 12px', fontSize: '16px', background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', outline: 'none' }
const iconBtnStyle: React.CSSProperties = { width: '28px', height: '28px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
const cardStyle: React.CSSProperties ={ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }
const cfgLabelStyle: React.CSSProperties = { fontSize: '11px', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '10px' }
