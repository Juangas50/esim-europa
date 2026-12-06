/**
 * Fechas y horas que se muestran en el portal.
 *
 * Siempre en hora de Argentina (America/Argentina/Buenos_Aires), la misma para todos y en cualquier pantalla.
 * Sin una zona fija, el servidor (UTC) y el navegador de cada persona dan horas distintas
 * para el mismo movimiento.
 */
const TZ = 'America/Argentina/Buenos_Aires'

function parse(iso: string | null | undefined): Date | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Fecha y hora completas: dd/mm/aaaa hh:mm (24 h, hora de Argentina). */
export function fmtDateTime(iso: string | null | undefined): string {
  const d = parse(iso)
  if (!d) return '—'
  return d.toLocaleString('es-AR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
}

/** Versión corta para tablas pequeñas: dd/mm hh:mm (24 h, hora de Argentina). */
export function fmtDayTime(iso: string | null | undefined): string {
  const d = parse(iso)
  if (!d) return '—'
  return d.toLocaleString('es-AR', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
}
