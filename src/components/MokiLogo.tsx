const EARS = 'M30 54 C26 26 38 10 54 10 C70 10 82 24 80 42 Z M170 54 C174 26 162 10 146 10 C130 10 118 24 120 42 Z'
const BAND = 'M2 68 C10 42 36 30 66 32 C84 33 94 40 100 40 C106 40 116 33 134 32 C164 30 190 42 198 68 C190 92 166 102 140 96 C124 92 112 88 100 88 C88 88 76 92 60 96 C34 102 10 92 2 68 Z'

/** Antifaz de Moki. `bg` es el color del fondo: los ojos son huecos. */
export function MokiMark({ size = 40, ink = 'var(--text)', bg = 'var(--bg)' }: { size?: number; ink?: string; bg?: string }) {
  return (
    <svg width={size} height={size / 2} viewBox="0 2 200 100" aria-hidden="true">
      <path d={EARS} fill={ink} />
      <path d={BAND} fill={ink} />
      <circle cx="65" cy="64" r="13.5" fill={bg} />
      <circle cx="135" cy="64" r="13.5" fill={bg} />
    </svg>
  )
}

/** Logo completo: antifaz + "moki" con la moneda como punto de la i. */
export default function MokiLogo({ size = 32, color = 'var(--text)', bg = 'var(--bg)' }: { size?: number; color?: string; bg?: string }) {
  return (
    <span role="img" aria-label="moki" style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.2 }}>
      <MokiMark size={size * 1.55} ink={color} bg={bg} />
      <span aria-hidden="true" style={{ fontFamily: 'var(--font)', fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: '-0.045em', color }}>
        mok<span style={{ position: 'relative' }}>ı<span style={{
          position: 'absolute', left: '50%', top: '0.02em', width: '0.23em', height: '0.23em', marginLeft: '-0.115em',
          borderRadius: '50%', background: 'var(--gold)', boxShadow: 'inset 0 0 0 0.03em #C99A12',
        }} /></span>
      </span>
    </span>
  )
}

/** Ícono de la app: antifaz Salvia sobre Bosque. */
export function MokiIcon({ size = 40 }: { size?: number }) {
  return (
    <span role="img" aria-label="Moki" style={{
      width: size, height: size, borderRadius: size * 0.23, background: 'var(--text)', flexShrink: 0,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <MokiMark size={size * 0.74} ink="var(--sage)" bg="var(--text)" />
    </span>
  )
}
