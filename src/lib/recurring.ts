import type { Recurring } from '@/types'
import { todayStr, currentMonthKey } from '@/lib/dates'

const pad = (n: number) => String(n).padStart(2, '0')

/** Día real en un mes: el «día 31» en febrero cae el 28 (o 29) */
export function effectiveDay(day: number, monthKey: string) {
  const [y, m] = monthKey.split('-').map(Number)
  return Math.min(day, new Date(y, m, 0).getDate())
}

/** Fecha 'YYYY-MM-DD' en la que toca este mes */
export function dueDateThisMonth(r: Recurring) {
  const key = currentMonthKey()
  return `${key}-${pad(effectiveDay(r.day_of_month, key))}`
}

const doneThisMonth = (r: Recurring) => r.last_done === currentMonthKey()

/** Ya llegó su día este mes y no se ha registrado ni omitido */
export function isDue(r: Recurring) {
  return !doneThisMonth(r) && dueDateThisMonth(r) <= todayStr()
}

/** Todavía no llega su día este mes */
export function isUpcoming(r: Recurring) {
  return !doneThisMonth(r) && dueDateThisMonth(r) > todayStr()
}

export const byDay = (a: Recurring, b: Recurring) => a.day_of_month - b.day_of_month
