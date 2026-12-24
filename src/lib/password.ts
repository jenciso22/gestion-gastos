export function passwordStrength(p: string): { level: number; label: string; color: string } {
  let score = 0
  if (p.length >= 8) score++
  if (/[a-zA-Z]/.test(p) && /\d/.test(p)) score++
  if (p.length >= 12 || /[^a-zA-Z0-9]/.test(p)) score++
  if (score <= 1) return { level: 1, label: 'baja', color: 'var(--red)' }
  if (score === 2) return { level: 2, label: 'media', color: 'var(--text)' }
  return { level: 3, label: 'alta', color: 'var(--green)' }
}
