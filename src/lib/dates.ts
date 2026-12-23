// Fechas como 'YYYY-MM-DD' en hora local (evita el desfase de zona horaria de new Date(str))

const pad = (n: number) => String(n).padStart(2, '0')

export function toDateStr(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayStr() {
  return toDateStr(new Date())
}

export function yesterdayStr() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return toDateStr(d)
}

export function parseDate(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 'Hoy', 'Ayer' o 'lun 21 dic' */
export function dayLabel(s: string) {
  if (s === todayStr()) return 'Hoy'
  if (s === yesterdayStr()) return 'Ayer'
  return parseDate(s).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '')
}

/** '21 dic' */
export function shortDate(s: string) {
  return parseDate(s).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '')
}

export const monthKeyOf = (dateStr: string) => dateStr.slice(0, 7)

export function currentMonthKey() {
  return monthKeyOf(todayStr())
}

export function shiftMonth(key: string, delta: number) {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

/** 'Diciembre 2026' (o solo 'Diciembre' con withYear=false) */
export function monthLabel(key: string, withYear = true) {
  const [y, m] = key.split('-').map(Number)
  const s = new Date(y, m - 1, 1).toLocaleString('es-MX', withYear ? { month: 'long', year: 'numeric' } : { month: 'long' })
  const clean = s.replace(' de ', ' ')
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

export function daysLeftInMonth() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate()
}
