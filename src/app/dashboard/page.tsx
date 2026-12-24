'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { classifyExpense, parseAmount, fmtMXN, CATEGORIES, generateInviteCode, categoryEmoji, ruleKeyword } from '@/types'
import type { Expense, Profile, Couple, Budget, Income, Recurring, CategoryRule } from '@/types'
import { todayStr, dayLabel, monthKeyOf, currentMonthKey, shiftMonth } from '@/lib/dates'
import { isDue, isUpcoming, byDay, dueDateThisMonth } from '@/lib/recurring'
import MokiLogo from '@/components/MokiLogo'
import BottomNav, { type Tab } from '@/components/dashboard/BottomNav'
import AddTab, { type AddMode } from '@/components/dashboard/AddTab'
import ListTab from '@/components/dashboard/ListTab'
import SummaryTab from '@/components/dashboard/SummaryTab'
import BudgetTab from '@/components/dashboard/BudgetTab'
import SettingsTab from '@/components/dashboard/SettingsTab'
import EditSheet, { type EditDraft } from '@/components/dashboard/EditSheet'
import RecurringSheet, { type RecurringDraft } from '@/components/dashboard/RecurringSheet'
import MonthClose from '@/components/dashboard/MonthClose'

type State = 'loading' | 'ready' | 'noauth'

const ALL_CATEGORIES = [...CATEGORIES.map(c => ({ name: c.name, emoji: c.emoji })), { name: 'Otros', emoji: '💰' }]

function sortExpenses(list: Expense[]) {
  return [...list].sort((a, b) =>
    b.expense_date.localeCompare(a.expense_date) || (b.created_at || '').localeCompare(a.created_at || ''))
}

function sortIncomes(list: Income[]) {
  return [...list].sort((a, b) =>
    b.income_date.localeCompare(a.income_date) || (b.created_at || '').localeCompare(a.created_at || ''))
}

const capitalize = (text: string) => text.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
const CLOSE_KEY = 'moki-cierre-visto'
const BUDGET_COPY_KEY = 'moki-presupuesto-copiado'
const readFlag = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const writeFlag = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* modo privado */ } }

export default function Dashboard() {
  const router = useRouter()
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
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey)
  const [inviteCode, setInviteCode] = useState('')
  const [joiningCode, setJoiningCode] = useState('')
  const [joinMsg, setJoinMsg] = useState('')
  const [budgetEdit, setBudgetEdit] = useState<Record<string, string>>({})
  const [budgetMsg, setBudgetMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [budgetSaving, setBudgetSaving] = useState(false)
  const [expenseDate, setExpenseDate] = useState(todayStr)
  const [editing, setEditing] = useState<EditDraft | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState('')
  const [incomes, setIncomes] = useState<Income[]>([])
  const [recurring, setRecurring] = useState<Recurring[]>([])
  const [rules, setRules] = useState<CategoryRule[]>([])
  const [prevBudgets, setPrevBudgets] = useState<Budget[]>([])
  const [mode, setMode] = useState<AddMode>('expense')
  const [showRecurring, setShowRecurring] = useState(false)
  const [busyRecurring, setBusyRecurring] = useState<string | null>(null)
  const [budgetsCopied, setBudgetsCopied] = useState(false)
  const [closeSeen, setCloseSeen] = useState<string | null>('?')   // '?' = aún no se lee localStorage

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const thisMonthKey = currentMonthKey()

  function showResult(msg: { type: 'ok' | 'err'; text: string }) {
    setResultMsg(msg)
    setTimeout(() => setResultMsg(m => (m === msg ? null : m)), msg.type === 'ok' ? 4000 : 6000)
  }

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
      const prev = shiftMonth(currentMonthKey(), -1).split('-').map(Number)
      const num = <T extends { amount: number }>(rows: T[] | null) => (rows || []).map(r => ({ ...r, amount: Number(r.amount) }))
      // Las tablas nuevas pueden no existir todavía: si fallan, se quedan vacías
      const [exp, bud, prevBud, inc, rec, rul] = await Promise.all([
        supabase.from('expenses').select('*').eq('couple_id', coupleData.id).order('expense_date', { ascending: false }),
        supabase.from('budgets').select('*').eq('couple_id', coupleData.id).eq('month', currentMonth).eq('year', currentYear),
        supabase.from('budgets').select('*').eq('couple_id', coupleData.id).eq('month', prev[1]).eq('year', prev[0]),
        supabase.from('incomes').select('*').eq('couple_id', coupleData.id).order('income_date', { ascending: false }),
        supabase.from('recurring').select('*').eq('couple_id', coupleData.id),
        supabase.from('category_rules').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      ])
      setExpenses(num(exp.data))
      let monthBudgets = num(bud.data)
      const lastBudgets = num(prevBud.data)
      // Mes nuevo sin presupuestos: se copian los del mes anterior (una vez por mes)
      if (!bud.error && !monthBudgets.length && lastBudgets.length && readFlag(BUDGET_COPY_KEY) !== currentMonthKey()) {
        const { data: copied } = await supabase.from('budgets').upsert(
          lastBudgets.map(b => ({ couple_id: coupleData.id, user_id: userId, category: b.category, amount: b.amount, month: currentMonth, year: currentYear })),
          { onConflict: 'couple_id,category,month,year' }).select()
        if (copied?.length) {
          monthBudgets = num(copied)
          writeFlag(BUDGET_COPY_KEY, currentMonthKey())
          setBudgetsCopied(true)
        }
      }
      setBudgets(monthBudgets)
      setPrevBudgets(lastBudgets)
      setIncomes(sortIncomes(num(inc.data)))
      setRecurring(num(rec.data))
      setRules(rul.data || [])
    }
    setState('ready')
  }, [currentMonth, currentYear])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        router.replace('/auth/reset')
      } else if (event === 'SIGNED_OUT' || (!session && event === 'INITIAL_SESSION')) {
        setState('noauth')
      } else if (session?.user) {
        loadData(session.user.id)
      }
    })
    return () => subscription.unsubscribe()
  }, [loadData, router])

  useEffect(() => {
    try { setCloseSeen(localStorage.getItem(CLOSE_KEY)) } catch { setCloseSeen(null) }
  }, [])

  function dismissClose(month: string) {
    setCloseSeen(month)
    try { localStorage.setItem(CLOSE_KEY, month) } catch { /* modo privado */ }
  }

  async function addIncome() {
    if (loading || !input.trim() || !profile || !couple) return
    const parsed = parseAmount(input)
    if (!parsed) { showResult({ type: 'err', text: 'No encontré el monto. Ej: «20000 sueldo»' }); return }
    const description = capitalize(parsed.desc || 'Ingreso')
    setLoading(true)
    setResultMsg(null)
    const { data, error } = await supabase.from('incomes').insert({
      couple_id: couple.id, user_id: profile.id, description, amount: parsed.amount,
      income_date: expenseDate || todayStr(),
    }).select().single()
    if (error || !data) {
      showResult({ type: 'err', text: 'No se pudo guardar el ingreso. Intenta de nuevo.' })
    } else {
      setInput('')
      setIncomes(prev => sortIncomes([{ ...data, amount: Number(data.amount) }, ...prev]))
      const when = data.income_date !== todayStr() ? ` (${dayLabel(data.income_date)})` : ''
      showResult({ type: 'ok', text: `+${fmtMXN(parsed.amount)} · ${description} registrado como ingreso${when}` })
      setExpenseDate(todayStr())
      setMode('expense')
    }
    setLoading(false)
  }

  async function addExpense() {
    if (mode === 'income') return addIncome()
    if (loading || !input.trim() || !profile || !couple) return
    const parsed = parseAmount(input)
    if (!parsed) { showResult({ type: 'err', text: 'No encontré el monto. Ej: «800 mercado walmart»' }); return }
    const cat = classifyExpense(parsed.desc || input, rules)
    const words = (parsed.desc || input).trim().split(' ')
    const description = capitalize(parsed.desc || input)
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
      showResult({ type: 'err', text: 'No se pudo guardar. Intenta de nuevo.' })
    } else {
      setInput('')
      setExpenses(prev => sortExpenses([data, ...prev]))
      const when = data.expense_date !== todayStr() ? ` (${dayLabel(data.expense_date)})` : ''
      showResult({ type: 'ok', text: `${fmtMXN(parsed.amount)} · ${description} guardado en ${cat.name}${cat.learned ? ' (como me enseñaste)' : ''}${when}` })
      setExpenseDate(todayStr())
    }
    setLoading(false)
  }

  function startEdit(e: Expense) {
    setEditError('')
    setEditing({ kind: 'expense', id: e.id, description: e.description, amount: String(e.amount), category: e.category, origCategory: e.category, date: e.expense_date })
  }

  function startEditIncome(i: Income) {
    setEditError('')
    setEditing({ kind: 'income', id: i.id, description: i.description, amount: String(i.amount), category: '', origCategory: '', date: i.income_date })
  }

  /** Recuerda palabra → categoría para la próxima vez */
  async function learnRule(description: string, category: string) {
    if (!profile) return
    const keyword = ruleKeyword(description)
    if (keyword.length < 2) return
    const { data } = await supabase.from('category_rules')
      .upsert({ user_id: profile.id, keyword, category }, { onConflict: 'user_id,keyword' })
      .select().single()
    if (data) setRules(prev => [data, ...prev.filter(r => r.keyword !== keyword)])
  }

  async function saveEdit() {
    if (!editing || !couple || editSaving) return
    const amount = Number(editing.amount)
    if (!editing.description.trim() || !amount || amount <= 0 || !editing.date) {
      setEditError('Revisa la descripción, el monto y la fecha.')
      return
    }
    setEditError('')
    if (editing.kind === 'income') {
      setEditSaving(true)
      const { data, error } = await supabase.from('incomes').update({
        description: editing.description.trim(), amount, income_date: editing.date,
      }).eq('id', editing.id).eq('couple_id', couple.id).select().single()
      setEditSaving(false)
      if (error || !data) { setEditError('No se pudieron guardar los cambios.'); return }
      setIncomes(prev => sortIncomes(prev.map(x => x.id === data.id ? { ...data, amount: Number(data.amount) } : x)))
      setEditing(null)
      return
    }
    const cat = ALL_CATEGORIES.find(c => c.name === editing.category) || ALL_CATEGORIES[ALL_CATEGORIES.length - 1]
    setEditSaving(true)
    const { data, error } = await supabase.from('expenses').update({
      description: editing.description.trim(), amount, category: cat.name, emoji: cat.emoji, expense_date: editing.date,
    }).eq('id', editing.id).eq('couple_id', couple.id).select().single()
    setEditSaving(false)
    if (error || !data) { setEditError('No se pudieron guardar los cambios.'); return }
    setExpenses(prev => sortExpenses(prev.map(x => x.id === data.id ? data : x)))
    if (editing.category !== editing.origCategory) learnRule(editing.description, cat.name)
    setEditing(null)
  }

  async function deleteEditing() {
    if (!couple || !editing || !confirm(`¿Eliminar "${editing.description}"?`)) return
    const isIncome = editing.kind === 'income'
    setEditSaving(true)
    const { error } = await supabase.from(isIncome ? 'incomes' : 'expenses').delete().eq('id', editing.id).eq('couple_id', couple.id)
    setEditSaving(false)
    if (error) { setEditError(isIncome ? 'No se pudo eliminar el ingreso.' : 'No se pudo eliminar el gasto.'); return }
    if (isIncome) setIncomes(prev => prev.filter(i => i.id !== editing.id))
    else setExpenses(prev => prev.filter(e => e.id !== editing.id))
    setEditing(null)
  }

  async function saveBudgets() {
    if (!profile || !couple || budgetSaving) return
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
    setBudgetSaving(true)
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
    setBudgetSaving(false)
    if (error) {
      setBudgetMsg({ type: 'err', text: 'No se pudieron guardar los presupuestos.' })
    } else {
      const { data } = await supabase.from('budgets').select('*')
        .eq('couple_id', couple.id).eq('month', currentMonth).eq('year', currentYear)
      setBudgets(data || [])
      setBudgetEdit({})
      setBudgetMsg({ type: 'ok', text: 'Presupuestos guardados' })
      setTimeout(() => setBudgetMsg(null), 3000)
    }
  }

  async function saveRecurring(d: RecurringDraft): Promise<string | null> {
    if (!profile || !couple) return 'Sin sesión'
    const row = {
      kind: d.kind, description: d.description.trim(), amount: Number(d.amount),
      category: d.kind === 'income' ? null : d.category, day_of_month: Number(d.day),
    }
    const q = d.id
      ? supabase.from('recurring').update(row).eq('id', d.id).eq('couple_id', couple.id)
      : supabase.from('recurring').insert({ ...row, couple_id: couple.id, user_id: profile.id })
    const { data, error } = await q.select().single()
    if (error || !data) return 'No se pudo guardar. ¿Ya corriste el SQL de las tablas nuevas?'
    const saved = { ...data, amount: Number(data.amount) }
    setRecurring(prev => d.id ? prev.map(r => r.id === saved.id ? saved : r) : [...prev, saved])
    return null
  }

  async function deleteRecurring(id: string): Promise<string | null> {
    if (!couple) return 'Sin sesión'
    const { error } = await supabase.from('recurring').delete().eq('id', id).eq('couple_id', couple.id)
    if (error) return 'No se pudo quitar.'
    setRecurring(prev => prev.filter(r => r.id !== id))
    return null
  }

  async function markRecurringDone(r: Recurring) {
    const month = thisMonthKey
    const { error } = await supabase.from('recurring').update({ last_done: month }).eq('id', r.id)
    if (!error) setRecurring(prev => prev.map(x => x.id === r.id ? { ...x, last_done: month } : x))
    return !error
  }

  async function payRecurring(r: Recurring, amount: number = r.amount) {
    if (!profile || !couple || busyRecurring || !(amount > 0)) return
    setBusyRecurring(r.id)
    const date = dueDateThisMonth(r)
    let ok = false
    if (r.kind === 'income') {
      const { data } = await supabase.from('incomes').insert({
        couple_id: couple.id, user_id: profile.id, description: r.description, amount, income_date: date,
      }).select().single()
      if (data) { setIncomes(prev => sortIncomes([{ ...data, amount: Number(data.amount) }, ...prev])); ok = true }
    } else {
      const category = r.category || 'Otros'
      const { data } = await supabase.from('expenses').insert({
        user_id: profile.id, couple_id: couple.id, description: r.description, amount,
        category, emoji: categoryEmoji(category), merchant: '', paid_by: profile.name, expense_date: date,
      }).select().single()
      if (data) { setExpenses(prev => sortExpenses([data, ...prev])); ok = true }
    }
    if (ok) ok = await markRecurringDone(r)
    setBusyRecurring(null)
    showResult(ok
      ? { type: 'ok', text: `${r.kind === 'income' ? '+' : ''}${fmtMXN(amount)} · ${r.description} registrado` }
      : { type: 'err', text: 'No se pudo registrar. Intenta de nuevo.' })
  }

  async function skipRecurring(r: Recurring) {
    if (busyRecurring) return
    setBusyRecurring(r.id)
    const ok = await markRecurringDone(r)
    setBusyRecurring(null)
    if (!ok) showResult({ type: 'err', text: 'No se pudo guardar. Intenta de nuevo.' })
  }

  async function deleteRule(rule: CategoryRule) {
    const { error } = await supabase.from('category_rules').delete().eq('id', rule.id)
    if (!error) setRules(prev => prev.filter(r => r.id !== rule.id))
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
      await supabase.from('incomes').update({ couple_id: targetCouple.id }).eq('couple_id', couple.id)
      await supabase.from('recurring').update({ couple_id: targetCouple.id }).eq('couple_id', couple.id)
      await supabase.from('budgets').delete().eq('couple_id', couple.id)
      const { error: delErr } = await supabase.from('couples').delete().eq('id', couple.id)
      if (delErr) { setJoinMsg('Vinculados, pero no se pudo borrar tu pareja anterior'); return }
    }
    setJoinMsg('¡Vinculados! 🎉')
    setTimeout(() => loadData(profile.id), 1000)
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.replace('/')
  }

  useEffect(() => {
    if (state === 'noauth') router.replace('/auth')
  }, [state, router])

  if (state !== 'ready') return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <MokiLogo size={28} />
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{state === 'noauth' ? 'Redirigiendo…' : 'Cargando…'}</div>
    </div>
  )

  const hasPartner = !!couple?.user_b
  const isMine = (e: Expense) => e.user_id === profile?.id
  const payerName = (e: Expense) =>
    isMine(e) ? profile?.name : (partnerProfile && e.user_id === partnerProfile.id ? partnerProfile.name : e.paid_by)

  const monthExpenses = expenses.filter(e => monthKeyOf(e.expense_date) === selectedMonth)
  const thisMonthExpenses = expenses.filter(e => monthKeyOf(e.expense_date) === thisMonthKey)
  const minMonth = expenses.reduce((m, e) => (monthKeyOf(e.expense_date) < m ? monthKeyOf(e.expense_date) : m), thisMonthKey)
  const recentExpenses = [...expenses].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')).slice(0, 5)

  const getBudget = (cat: string) => budgets.find(b => b.category === cat)?.amount || 0
  const getSpent = (cat: string) => thisMonthExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0)
  const monthBudget = budgets.reduce((s, b) => s + b.amount, 0)
  const monthSpent = thisMonthExpenses.reduce((s, e) => s + e.amount, 0)
  const incomesOf = (key: string) => incomes.filter(i => monthKeyOf(i.income_date) === key)
  const sumOf = (xs: { amount: number }[]) => xs.reduce((s, x) => s + x.amount, 0)
  const monthIncome = sumOf(incomesOf(thisMonthKey))

  const due = recurring.filter(isDue).sort(byDay)
  const next = recurring.filter(isUpcoming).sort(byDay)[0] || null

  // Cierre de mes: los primeros 10 días, si el mes anterior tuvo gastos y no se ha cerrado la tarjeta
  const prevMonthKey = shiftMonth(thisMonthKey, -1)
  const showClose = closeSeen !== '?' && closeSeen !== prevMonthKey && now.getDate() <= 10
    && expenses.some(e => monthKeyOf(e.expense_date) === prevMonthKey)

  function goTo(t: Tab) {
    setTab(t)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <main style={{ padding: '44px 20px calc(116px + env(safe-area-inset-bottom))' }}>
        {tab === 'add' && (
          <AddTab name={profile?.name || ''} mode={mode} setMode={setMode} input={input} setInput={setInput}
            expenseDate={expenseDate} setExpenseDate={setExpenseDate}
            onAdd={addExpense} saving={loading} resultMsg={resultMsg}
            monthSpent={monthSpent} monthBudget={monthBudget} monthIncome={monthIncome}
            recent={recentExpenses} onOpen={startEdit} goTo={goTo}
            due={due} next={next} busyRecurring={busyRecurring}
            onPayRecurring={payRecurring} onSkipRecurring={skipRecurring} onManageRecurring={() => setShowRecurring(true)}
            monthClose={showClose ? (
              <MonthClose month={prevMonthKey} expenses={expenses} incomes={incomes} budgets={prevBudgets}
                onDismiss={() => dismissClose(prevMonthKey)}
                onSeeSummary={() => { dismissClose(prevMonthKey); setSelectedMonth(prevMonthKey); goTo('summary') }} />
            ) : null} />
        )}
        {tab === 'list' && (
          <ListTab month={selectedMonth} setMonth={setSelectedMonth} minMonth={minMonth}
            all={expenses} expenses={monthExpenses} incomes={incomesOf(selectedMonth)}
            onOpen={startEdit} onOpenIncome={startEditIncome} payerName={hasPartner ? payerName : undefined} />
        )}
        {tab === 'summary' && (
          <SummaryTab month={selectedMonth} setMonth={setSelectedMonth} minMonth={minMonth}
            all={expenses} monthExpenses={monthExpenses} getBudget={getBudget} goBudget={() => goTo('budget')}
            monthIncome={sumOf(incomesOf(selectedMonth))} />
        )}
        {tab === 'budget' && (
          <BudgetTab categories={CATEGORIES.map(c => c.name)} getBudget={getBudget} getSpent={getSpent}
            edits={budgetEdit} setEdit={(cat, val) => setBudgetEdit(prev => ({ ...prev, [cat]: val }))}
            onSave={saveBudgets} saving={budgetSaving} msg={budgetMsg} copied={budgetsCopied} />
        )}
        {tab === 'settings' && (
          <SettingsTab name={profile?.name || ''} email={profile?.email || ''}
            partnerName={hasPartner ? (partnerProfile?.name || 'tu pareja') : null}
            inviteCode={inviteCode} joiningCode={joiningCode} setJoiningCode={setJoiningCode}
            onJoin={joinCouple} joinMsg={joinMsg} onSignOut={signOut}
            recurringCount={recurring.length} onManageRecurring={() => setShowRecurring(true)}
            rules={rules} onDeleteRule={deleteRule} />
        )}
      </main>

      <BottomNav tab={tab} onChange={goTo} />

      {editing && (
        <EditSheet draft={editing} setDraft={setEditing} onClose={() => setEditing(null)}
          onSave={saveEdit} onDelete={deleteEditing} saving={editSaving} error={editError}
          categories={ALL_CATEGORIES.map(c => c.name)} />
      )}

      {showRecurring && (
        <RecurringSheet items={recurring} categories={ALL_CATEGORIES.map(c => c.name)}
          onClose={() => setShowRecurring(false)} onSave={saveRecurring} onDelete={deleteRecurring} />
      )}
    </>
  )
}
