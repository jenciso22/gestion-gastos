import { MokiMark } from '@/components/MokiLogo'

/** Estado vacío: uno de los pocos lugares donde aparece Moki dentro de la app */
export default function EmptyMoki({ title, text }: { title: string; text: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '44px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <MokiMark size={84} ink="var(--sage)" bg="var(--bg)" />
      <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>{title}</div>
      <div style={{ fontSize: 14, color: 'var(--muted)', maxWidth: 260, lineHeight: 1.45 }}>{text}</div>
    </div>
  )
}
