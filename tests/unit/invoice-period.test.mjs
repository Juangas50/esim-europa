// Ejecutar (Node 23.6 o superior): node --test tests/unit/invoice-period.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { monthlyInvoicePeriod, nextDay } from '../../src/lib/invoice-period.ts'

// Minutos que devuelve getTimezoneOffset() el 1 de julio: sirve para comprobar que la zona se aplicó.
const ZONES = [
  ['Europe/Madrid', -120], // UTC+2 en verano, UTC+1 en invierno
  ['America/Argentina/Buenos_Aires', 180], // UTC-3
  ['UTC', 0],
]

for (const [zone, julyOffset] of ZONES) {
  test(`el periodo es el mes en curso en ${zone}`, () => {
    process.env.TZ = zone
    assert.equal(new Date(2026, 6, 1).getTimezoneOffset(), julyOffset)

    // Primer y último instante del mes: los casos en que antes se corría un día.
    for (const now of [new Date(2026, 11, 1, 0, 0), new Date(2026, 11, 27, 12, 0), new Date(2026, 11, 31, 23, 59)]) {
      assert.deepEqual(monthlyInvoicePeriod(now), { periodStart: '2026-12-01', periodEnd: '2026-12-31', dueDate: '2027-01-15' })
    }
    assert.deepEqual(monthlyInvoicePeriod(new Date(2026, 6, 15)), { periodStart: '2026-07-01', periodEnd: '2026-07-31', dueDate: '2026-08-15' })
    assert.deepEqual(monthlyInvoicePeriod(new Date(2028, 1, 10)), { periodStart: '2028-02-01', periodEnd: '2028-02-29', dueDate: '2028-03-15' })
  })

  test(`el mes anterior es el último cerrado y no nace vencido en ${zone}`, () => {
    process.env.TZ = zone
    const november = { periodStart: '2026-11-01', periodEnd: '2026-11-30' }
    // Hasta el 15 vence este mes; pasado el 15, el que viene.
    assert.deepEqual(monthlyInvoicePeriod(new Date(2026, 11, 1), 1), { ...november, dueDate: '2026-12-15' })
    assert.deepEqual(monthlyInvoicePeriod(new Date(2026, 11, 15, 23, 59), 1), { ...november, dueDate: '2026-12-15' })
    assert.deepEqual(monthlyInvoicePeriod(new Date(2026, 11, 27), 1), { ...november, dueDate: '2027-01-15' })
    // En enero el mes anterior es diciembre del año pasado.
    assert.deepEqual(monthlyInvoicePeriod(new Date(2027, 0, 3), 1), { periodStart: '2026-12-01', periodEnd: '2026-12-31', dueDate: '2027-01-15' })
  })

  test(`un pedido del día 31 entra en el filtro en ${zone}`, () => {
    process.env.TZ = zone
    const { periodStart, periodEnd } = monthlyInvoicePeriod(new Date(2026, 11, 27))
    // Igual que la consulta: created_at >= periodStart y < nextDay(periodEnd), con las fechas sueltas en UTC.
    const from = Date.parse(periodStart)
    const to = Date.parse(nextDay(periodEnd))
    const billed = iso => Date.parse(iso) >= from && Date.parse(iso) < to

    assert.equal(billed('2026-12-31T12:00:00Z'), true)
    assert.equal(billed('2026-12-31T23:59:59.999Z'), true)
    assert.equal(billed('2027-01-01T00:00:00Z'), false)
    assert.equal(billed('2026-11-30T23:59:59.999Z'), false)
  })
}

test('nextDay cruza mes y año y rechaza lo que no es una fecha', () => {
  assert.equal(nextDay('2026-12-31'), '2027-01-01')
  assert.equal(nextDay('2026-02-28'), '2026-03-01')
  assert.equal(nextDay('2026-13-01'), null)
})
