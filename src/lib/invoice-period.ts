/**
 * Periodo de facturación como fechas de calendario (YYYY-MM-DD).
 *
 * No usar toISOString() sobre una fecha local: convierte a UTC y, al este de Greenwich,
 * la medianoche del día 1 pasa a ser el último día del mes anterior.
 */
function toDateString(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

/**
 * Mes a facturar según el calendario de quien factura: el que está en curso (monthsAgo = 0) o uno ya cerrado.
 * Vence el 15 del mes siguiente al período; si esa fecha ya pasó, el próximo 15.
 */
export function monthlyInvoicePeriod(now: Date, monthsAgo = 0) {
  const year = now.getFullYear()
  const month = now.getMonth() - monthsAgo
  let due = new Date(year, month + 1, 15)
  if (due < new Date(year, now.getMonth(), now.getDate())) {
    due = new Date(year, now.getMonth() + (now.getDate() > 15 ? 1 : 0), 15)
  }
  return {
    periodStart: toDateString(new Date(year, month, 1)),
    periodEnd: toDateString(new Date(year, month + 1, 0)),
    dueDate: toDateString(due),
  }
}

/**
 * Día siguiente a una fecha YYYY-MM-DD, o null si no es una fecha.
 * Filtrar con `< día siguiente` incluye el último día entero, hasta la última fracción de segundo.
 */
export function nextDay(date: string): string | null {
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return null
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}
