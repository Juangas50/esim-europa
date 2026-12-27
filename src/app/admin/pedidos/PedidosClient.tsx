'use client'

import { useState, useEffect } from 'react'
import Glyph from "@/components/ui/Glyph"
import { updateOrderStatus, deliverOrder, deliverGroupOrders, resendDeliveryEmail, resendGroupOrders, startManagement, voidOrder } from './actions'
import { parseActivationString, validateConfirmationCode } from '@/lib/esim/validate'
import { withTimeout, TIMEOUT_MESSAGE } from '@/lib/wallet'
import { fmtDateTime } from '@/lib/format'
import { toast } from '@/lib/toast'

// Formatea una fecha sin hora ('YYYY-MM-DD') a dd/mm/aaaa.
// No usa `new Date()` a propósito: ese constructor interpreta la cadena como
// medianoche UTC y, al renderizar en AR (UTC-3), mostraría el día anterior.
function formatDateOnly(d: string): string {
  const [y, m, day] = d.split('-')
  return y && m && day ? `${day}/${m}/${y}` : d
}

// ── Tipo unificado ────────────────────────────────────────────────────────────
export type UnifiedOrder = {
  id: string
  order_ref: string
  type: string
  status: string
  customer_name: string
  customer_lastname: string
  customer_email: string
  customer_passport: string | null
  // Columna `date` en Postgres → llega como 'YYYY-MM-DD' (sin hora ni zona)
  customer_dob: string | null
  customer_nationality: string | null
  activation_date: string | null
  pvp_at_time: number
  cost_at_time: number | null
  // Costo interno de Vodafone (solo admin). null = tarifa sin costo configurado
  vodafone_cost?: number | null
  created_at: string
  agencies: { name: string } | null
  users: { full_name: string } | null
  tariffs: { name: string } | null
  source: 'b2b' | 'b2c'
  payment_method: string | null
  // Stripe payment_intent id (b2c) — null hasta que el webhook confirma el pago
  payment_id: string | null
  activation_string: string | null
  confirmation_code: string | null
  // Motivo del último fallo de generación/entrega de QR (status === 'error')
  delivery_error: string | null
  // MultiSIM: datos de cada pedido individual dentro de la compra
  group_count: number
  group_orders: Array<{
    id: string
    order_ref: string
    activation_string: string | null
    confirmation_code: string | null
    status: string
  }>
}

// ── Estados ───────────────────────────────────────────────────────────────────
const STATUSES: Record<string, { label: string; color: string; bg: string }> = {
  pending_payment: { label: 'Sin pagar',        color: '#59677C', bg: 'rgba(89,103,124,0.14)' },
  pending_review: { label: 'Pendiente revisión', color: '#92580A', bg: 'rgba(146,88,10,0.12)' },
  paid:           { label: 'Tramitar',         color: '#1B2F4E', bg: 'rgba(242,107,74,0.24)'   },
  scheduled:      { label: 'Programado',          color: '#1B2F4E', bg: 'rgba(27,47,78,0.10)' },
  in_management: { label: 'En gestión',          color: '#FAF7F2', bg: '#1B2F4E' },
  qr_sent:        { label: 'QR Enviado',           color: '#1B2F4E', bg: 'rgba(201,151,58,0.26)' },
  activated:      { label: 'Activado',             color: '#187A42', bg: 'rgba(31,138,76,0.14)'  },
  expired:        { label: 'Expirado',             color: '#59677C', bg: 'rgba(89,103,124,0.14)' },
  cancelled:      { label: 'Cancelado',            color: '#C62828', bg: 'rgba(198,40,40,0.15)'  },
  error:          { label: 'Error de entrega',   color: '#C62828', bg: 'rgba(198,40,40,0.18)'  },
}

// "tramitar" agrupa paid (B2C) + pending_review (B2B): son lo mismo operativamente
const STATUS_FILTERS = [
  { id: 'all',      label: 'Todos'        },
  { id: 'tramitar', label: 'Tramitar'  },
  { id: 'scheduled',label: 'Programados'  },
  { id: 'qr_sent',  label: 'QR Enviado'  },
  { id: 'activated',label: 'Activados'   },
  { id: 'pending_payment', label: 'Sin pagar' },
  { id: 'cancelled',label: 'Cancelados'  },
]

function isTramitar(status: string) {
  return status === 'paid' || status === 'pending_review' || status === 'in_management'
}

// b2c_orders y orders tienen CHECK constraints de status distintos en la DB —
// el dropdown debe ofrecer/enviar el valor crudo real de cada tabla, no el
// status "unificado" que se usa solo para mostrar (ver mapB2CStatus en page.tsx).
const STATUS_OPTIONS_B2B = [
  // Pasar a "en gestión" bloquea la cancelación de la agencia; "Anular" devuelve el saldo y exige motivo.
  { value: 'in_management', label: 'Empezar a gestionar' },
  { value: 'qr_sent',       label: 'QR enviado' },
  { value: 'activated',     label: 'Activado' },
  { value: 'void',          label: 'Anular pedido…' },
]
const STATUS_OPTIONS_B2C = [
  { value: 'paid',       label: 'Pagado' },
  { value: 'processing', label: 'Procesando' },
  { value: 'qr_sent',    label: 'QR enviado' },
  { value: 'active',     label: 'Activado' },
  { value: 'expired',    label: 'Expirado' },
  { value: 'cancelled',  label: 'Cancelar' },
]

const SOURCE_FILTERS = [
  { id: 'all', label: 'Todos los canales' },
  { id: 'b2b', label: 'Agencias' },
  { id: 'b2c', label: 'Web' },
]

function SourceBadge({ source }: { source: 'b2b' | 'b2c' }) {
  if (source === 'b2c') return (
    <span style={{ background: 'rgba(27,47,78,0.12)', color: '#F26B4A', borderRadius: 5, padding: '2px 7px', fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>
      Web
    </span>
  )
  return (
    <span style={{ background: 'rgba(201,151,58,0.12)', color: '#C9973A', borderRadius: 5, padding: '2px 7px', fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>
      Agencia
    </span>
  )
}

export default function PedidosClient({ orders: initial }: { orders: UnifiedOrder[] }) {
  const [orders, setOrders]         = useState(initial)
  const [statusFilter, setStatus]   = useState('tramitar')
  const [sourceFilter, setSource]   = useState('all')
  const [search, setSearch]         = useState('')
  const [selected, setSelected]     = useState<UnifiedOrder | null>(null)
  const [updating, setUpdating]     = useState<string | null>(null)
  const [voidTarget, setVoidTarget] = useState<UnifiedOrder | null>(null)
  const [voidReason, setVoidReason] = useState('')
  const [voiding, setVoiding]       = useState(false)
  const [isMobile, setIsMobile]     = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  // ── Estado del formulario de entrega (single) ────────────────────────────
  const [activation, setActivation]   = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [deliverEmail, setDeliverEmail] = useState('')
  const [delivering, setDelivering]   = useState(false)
  const [deliverError, setDeliverError] = useState<string | null>(null)
  const [deliverOk, setDeliverOk]     = useState(false)

  // ── Estado del formulario de entrega (multi) ──────────────────────────────
  const [groupActivations, setGroupActivations] = useState<Record<string, string>>({})
  const [groupCodes, setGroupCodes]             = useState<Record<string, string>>({})
  const [groupDelivering, setGroupDelivering]   = useState(false)
  const [groupError, setGroupError]             = useState<string | null>(null)
  const [groupOk, setGroupOk]                   = useState(false)

  // ── Estado del reenvío ────────────────────────────────────────────────────
  const [resendEmail, setResendEmail] = useState('')
  const [resending, setResending]     = useState(false)
  const [resendError, setResendError] = useState<string | null>(null)
  const [resendOk, setResendOk]       = useState(false)
  const [showScheduledWarning, setShowScheduledWarning] = useState(false)

  // Validación en tiempo real
  const activationParsed  = parseActivationString(activation)
  const confirmationValid = validateConfirmationCode(confirmation)
  const canDeliver        = activationParsed.ok && confirmationValid && !delivering

  function resetDeliveryForm(newSelected?: UnifiedOrder | null) {
    setActivation(''); setConfirmation('')
    setDeliverError(null); setDeliverOk(false)
    setResendError(null); setResendOk(false)
    setGroupActivations({}); setGroupCodes({})
    setGroupError(null); setGroupOk(false)
    const email = newSelected?.customer_email ?? ''
    setDeliverEmail(email)
    setResendEmail(email)
  }

  // Entrega de grupo
  async function handleGroupDeliver() {
    if (!selected || groupDelivering) return
    setGroupDelivering(true)
    setGroupError(null)

    const deliveries = selected.group_orders.map(o => ({
      orderId: o.id,
      activationString: groupActivations[o.id] ?? '',
      confirmationCode: groupCodes[o.id] ?? '',
    }))

    const result = await deliverGroupOrders(
      deliveries,
      selected.customer_email,
      {
        name: selected.tariffs?.name ?? 'eSIM RUTA34',
        data_gb: 0,
        validity_days: 28,
        type: selected.type ?? 'local',
      },
      `${selected.customer_name} ${selected.customer_lastname}`,
      selected.pvp_at_time,
      deliverEmail.trim() || selected.customer_email,
    )

    if (result.ok) {
      setGroupOk(true)
      setOrders(prev => prev.map(o => o.id === selected.id ? { ...o, status: 'qr_sent' } : o))
      setSelected(prev => prev ? { ...prev, status: 'qr_sent' } : null)
      toast(`${selected.group_count} QRs enviados correctamente`)
    } else {
      setGroupError(result.error)
      toast(result.error, 'error')
    }
    setGroupDelivering(false)
  }

  async function handleResend() {
    if (!selected || resending) return
    setResending(true)
    setResendError(null)
    setResendOk(false)

    const toEmail = resendEmail.trim() || selected.customer_email

    let result: { ok: boolean; error?: string }
    if (selected.group_count > 1) {
      // Reenvío de grupo: busca activation_strings en la DB
      result = await resendGroupOrders(
        selected.group_orders.map(o => o.id),
        selected.customer_email,
        `${selected.customer_name} ${selected.customer_lastname}`,
        selected.pvp_at_time,
        toEmail !== selected.customer_email ? toEmail : undefined,
      )
    } else {
      result = await resendDeliveryEmail(selected.id, selected.source, toEmail !== selected.customer_email ? toEmail : undefined)
    }

    if (result.ok) { setResendOk(true); toast(`Email reenviado a ${toEmail}`) }
    else { setResendError(result.error ?? 'Error'); toast(result.error ?? 'Error', 'error') }
    setResending(false)
  }

  const filtered = orders.filter(o => {
    if (sourceFilter !== 'all' && o.source !== sourceFilter) return false
    if (statusFilter === 'tramitar' && !isTramitar(o.status)) return false
    if (statusFilter !== 'all' && statusFilter !== 'tramitar' && o.status !== statusFilter) return false
    if (search) {
      const q = search.toLowerCase()
      if (
        !o.order_ref.toLowerCase().includes(q) &&
        !o.customer_name.toLowerCase().includes(q) &&
        !o.customer_lastname.toLowerCase().includes(q) &&
        !o.customer_email.toLowerCase().includes(q)
      ) return false
    }
    return true
  })

  async function handleVoid() {
    if (!voidTarget) return
    setVoiding(true)
    let r: Awaited<ReturnType<typeof voidOrder>>
    try { r = await withTimeout(voidOrder(voidTarget.id, voidReason)) }
    catch { setVoiding(false); toast(TIMEOUT_MESSAGE, 'error'); return }
    setVoiding(false)
    if (!r.ok) { toast(r.error, 'error'); return }
    const id = voidTarget.id
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' } : o))
    setSelected(prev => (prev && prev.id === id) ? null : prev)
    setVoidTarget(null); setVoidReason('')
    toast(r.refunded ? 'Pedido anulado. Se devolvió el saldo a la agencia.' : 'Pedido anulado.')
  }

  async function handleStatus(orderId: string, status: string, source: 'b2b' | 'b2c') {
    if (source === 'b2b' && status === 'void') {
      const target = orders.find(o => o.id === orderId) ?? null
      setVoidTarget(target); setVoidReason('')
      return
    }
    if (source === 'b2b' && status === 'in_management') {
      setUpdating(orderId)
      let r: Awaited<ReturnType<typeof startManagement>>
      try { r = await withTimeout(startManagement(orderId)) }
      catch { setUpdating(null); toast(TIMEOUT_MESSAGE, 'error'); return }
      setUpdating(null)
      if (!r.ok) { toast(r.error, 'error'); return }
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'in_management' } : o))
      setSelected(prev => (prev && prev.id === orderId) ? { ...prev, status: 'in_management' } : prev)
      toast('En gestión. La agencia ya no puede cancelar este pedido.')
      return
    }
    setUpdating(orderId)
    const result = await updateOrderStatus(orderId, status, source)
    if (result.error) {
      toast('Error al actualizar el estado', 'error')
    } else {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o))
      if (selected?.id === orderId) {
        if (status === 'cancelled') {
          // Cerrar panel de detalles si se cancela
          setSelected(null)
          resetDeliveryForm(null)
          toast('Pedido cancelado')
        } else {
          setSelected(prev => prev ? { ...prev, status } : null)
          toast('Estado actualizado')
        }
      } else {
        toast('Estado actualizado')
      }
    }
    setUpdating(null)
  }

  async function handleDeliver() {
    if (!selected || !canDeliver) return
    // Si es programado, mostrar modal de confirmación
    if (selected.status === 'scheduled' && selected.activation_date) {
      setShowScheduledWarning(true)
      return
    }
    await executeDeliver()
  }

  async function executeDeliver() {
    if (!selected || !canDeliver) return
    setDelivering(true)
    setDeliverError(null)
    const result = await deliverOrder(selected.id, selected.source, activation, confirmation, deliverEmail.trim() || selected.customer_email)
    if (result.ok) {
      setDeliverOk(true)
      setOrders(prev => prev.map(o => o.id === selected.id ? { ...o, status: 'qr_sent' } : o))
      setSelected(prev => prev ? { ...prev, status: 'qr_sent' } : null)
      toast('QR enviado correctamente')
    } else {
      setDeliverError(result.error)
      toast(result.error, 'error')
    }
    setDelivering(false)
    setShowScheduledWarning(false)
  }

  const totalB2C = orders.filter(o => o.source === 'b2c').length
  const totalB2B = orders.filter(o => o.source === 'b2b').length

  return (
    <>
      {/* Resumen canales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Total de pedidos',  value: orders.length,  icon: '📊', accent: '#1B2F4E' },
          { label: 'Desde web',         value: totalB2C,       icon: '💻', accent: '#F26B4A' },
          { label: 'De agencias',       value: totalB2B,       icon: '🏢', accent: '#187A42' },
        ].map(s => (
          <div key={s.label} style={{ background: '#FAF7F2', border: '1px solid #D8D2C7', borderRadius: 12, padding: '18px 20px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: 13, color: '#59677C', marginBottom: 12, fontWeight: 500 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.accent, marginBottom: 8 }}>{s.value}</div>
            <div style={{ opacity: 0.5, display: "flex" }}><Glyph e={s.icon} size={22} /></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', minHeight: '100vh' }}>
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Filtros canal */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            {SOURCE_FILTERS.map(f => (
              <button key={f.id} onClick={() => setSource(f.id)} style={{
                padding: '8px 16px', borderRadius: 8, fontFamily: 'inherit', cursor: 'pointer',
                border: `1px solid ${sourceFilter === f.id ? '#F26B4A' : '#D8D2C7'}`,
                background: sourceFilter === f.id ? '#fff' : 'transparent',
                color: sourceFilter === f.id ? '#F26B4A' : '#59677C',
                fontWeight: sourceFilter === f.id ? 700 : 500, fontSize: 13,
                transition: 'all 0.2s ease',
              }}>
                {f.label}
              </button>
            ))}
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar ref., nombre, email..."
              style={{
                marginLeft: 'auto', background: '#fff', border: '1px solid #D8D2C7',
                borderRadius: 8, padding: '8px 14px', color: '#17202A', fontSize: 13,
                fontFamily: 'inherit', outline: 'none', minWidth: 240,
              }}
            />
          </div>

          {/* Filtros estado */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
            {STATUS_FILTERS.map(f => {
              const base = sourceFilter === 'all' ? orders : orders.filter(o => o.source === sourceFilter)
              const count = f.id === 'all' ? base.length
                : f.id === 'tramitar' ? base.filter(o => isTramitar(o.status)).length
                : base.filter(o => o.status === f.id).length
              return (
                <button key={f.id} onClick={() => setStatus(f.id)} style={{
                  padding: '8px 16px', borderRadius: 8, fontFamily: 'inherit', cursor: 'pointer',
                  border: `1px solid ${statusFilter === f.id ? '#F26B4A' : '#D8D2C7'}`,
                  background: statusFilter === f.id ? '#fff' : 'transparent',
                  color: statusFilter === f.id ? '#F26B4A' : '#59677C',
                  fontWeight: statusFilter === f.id ? 700 : 500, fontSize: 13,
                  transition: 'all 0.2s ease',
                }}>
                  {f.label} <span style={{ opacity: 0.5, marginLeft: 4 }}>({count})</span>
                </button>
              )
            })}
          </div>

          {/* ── Mobile: cards ────────────────────────────────────────────── */}
          {isMobile && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.length === 0 ? (
                <div style={{ padding: 48, textAlign: 'center', color: '#59677C', fontSize: 14, background: '#fff', borderRadius: 12, border: '1px solid #D8D2C7', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <div style={{ marginBottom: 8 }}>Sin pedidos</div>
                  <div style={{ fontSize: 12, color: '#8F97A3' }}>No hay registros que coincidan con los filtros</div>
                </div>
              ) : filtered.map(o => {
                const st = STATUSES[o.status] ?? STATUSES.pending_review
                const isPending = o.status === 'paid'
                return (
                  <div
                    key={o.id}
                    onClick={() => { setSelected(o); resetDeliveryForm() }}
                    style={{ background: '#fff', border: `2px solid ${selected?.id === o.id ? '#F26B4A' : '#D8D2C7'}`, borderRadius: 12, padding: 16, cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', transition: 'all 0.2s ease' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#F26B4A', fontWeight: 700 }}>{o.order_ref}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 6, background: st.bg, color: st.color, marginLeft: 8, flexShrink: 0 }}>
                        {st.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: '#1B2F4E' }}>{o.customer_name} {o.customer_lastname}</div>
                    <div style={{ fontSize: 12, color: '#59677C', marginBottom: 10 }}>{o.customer_email}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <SourceBadge source={o.source} />
                        {o.tariffs?.name && <span style={{ fontSize: 12, color: '#1B2F4E', fontWeight: 500 }}>{o.tariffs.name}</span>}
                        <span style={{ fontSize: 11, color: '#8F97A3' }} suppressHydrationWarning>{fmtDateTime(o.created_at)}</span>
                      </div>
                      {isPending && (
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#F26B4A' }}>Tramitar →</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── Desktop: tabla ───────────────────────────────────────────── */}
          {!isMobile && (
          <div style={{ background: '#FAF7F2', borderRadius: 12, border: '1px solid #D8D2C7', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
            {filtered.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#59677C', fontSize: 14 }}>
                <div style={{ marginBottom: 8 }}>Sin pedidos</div>
                <div style={{ fontSize: 13, color: '#8F97A3' }}>No hay registros que coincidan con los filtros</div>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #D8D2C7', background: '#ffffff' }}>
                    {['Ref / Fecha y hora', 'Canal', 'Cliente', 'Tarifa', 'Precios', 'Estado', 'Acción', ''].map(h => (
                      <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, color: '#59677C', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o, i) => {
                    const st = STATUSES[o.status] ?? STATUSES.pending_review
                    const isSelected = selected?.id === o.id
                    return (
                      <tr
                        key={o.id}
                        onClick={() => { const next = isSelected ? null : o; setSelected(next); resetDeliveryForm(next) }}
                        style={{ borderBottom: i < filtered.length - 1 ? '1px solid #D8D2C7' : 'none', cursor: 'pointer', background: isSelected ? '#E8F5EC' : 'transparent', transition: 'background 0.15s' }}
                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#FAF7F2' }}
                        onMouseLeave={e => { e.currentTarget.style.background = isSelected ? '#E8F5EC' : 'transparent' }}
                      >
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: 12, color: '#F26B4A', fontFamily: 'monospace', fontWeight: 700 }}>{o.order_ref}</div>
                          <div style={{ fontSize: 11, color: '#8F97A3', marginTop: 3 }} suppressHydrationWarning>{fmtDateTime(o.created_at)}</div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <SourceBadge source={o.source} />
                          {o.source === 'b2b' && (
                            <div style={{ marginTop: 6 }}>
                              <div style={{ fontSize: 13, fontWeight: 600, color: '#1B2F4E' }}>{o.agencies?.name ?? '—'}</div>
                              <div style={{ fontSize: 11, color: '#59677C' }}>{o.users?.full_name}</div>
                            </div>
                          )}
                          {o.source === 'b2c' && o.payment_method && (
                            <div style={{ fontSize: 11, color: '#59677C', marginTop: 3, textTransform: 'capitalize' }}>{o.payment_method}</div>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#1B2F4E' }}>{o.customer_name} {o.customer_lastname}</div>
                          <div style={{ fontSize: 11, color: '#59677C' }}>{o.customer_email}</div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: 13, marginBottom: 6, fontWeight: 500, color: '#1B2F4E' }}>{o.tariffs?.name ?? '—'}</div>
                          <span style={{
                            background: (o.type === 'prepago' || o.type === 'local') ? 'rgba(242,107,74,0.1)' : 'rgba(5,150,105,0.1)',
                            color: (o.type === 'prepago' || o.type === 'local') ? '#F26B4A' : '#187A42',
                            borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 700,
                          }}>
                            {(o.type === 'prepago' || o.type === 'local') ? 'SIM Local' : 'DataOnly'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: 11, whiteSpace: 'nowrap' }}>
                          {o.source === 'b2b' && o.cost_at_time != null ? (
                            <>
                              <div style={{ color: '#1B2F4E' }}>Agencia paga <b>US${o.cost_at_time.toFixed(2)}</b></div>
                              <div style={{ color: '#59677C' }}>Vodafone {o.vodafone_cost != null ? `US$${o.vodafone_cost.toFixed(2)}` : 'sin costo'}</div>
                              {o.vodafone_cost != null && <div style={{ color: '#187A42', fontWeight: 700 }}>Margen US${(o.cost_at_time - o.vodafone_cost).toFixed(2)}</div>}
                              <div style={{ color: '#8F97A3' }}>PVP agencia US${o.pvp_at_time.toFixed(2)}</div>
                            </>
                          ) : <span style={{ color: '#8F97A3' }}>—</span>}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ background: st.bg, color: st.color, borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 700 }}>{st.label}</span>
                        </td>
                        <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                          {o.source === 'b2b' && o.status === 'cancelled' ? (
                            <span style={{ color: '#59677C', fontSize: 12 }}>Cancelado: sin cambios</span>
                          ) : (
                          <select
                            disabled={updating === o.id}
                            onChange={e => { if (e.target.value) handleStatus(o.id, e.target.value, o.source); e.target.value = '' }}
                            defaultValue=""
                            style={{ background: '#fff', border: '1px solid #D8D2C7', borderRadius: 7, padding: '7px 11px', color: '#1B2F4E', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>
                            <option value="" disabled>{updating === o.id ? 'Guardando...' : 'Cambiar estado'}</option>
                            {(o.source === 'b2c' ? STATUS_OPTIONS_B2C : STATUS_OPTIONS_B2B.filter(opt =>
                              // «Empezar a gestionar» solo si aún no se ha empezado; «Anular» no si ya está cancelado
                              !(opt.value === 'in_management' && o.status !== 'pending_review' && o.status !== 'scheduled') &&
                              !(opt.value === 'void' && o.status === 'cancelled')
                            )).map(opt => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ color: '#F26B4A', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
                            {isSelected ? "Cerrar" : "Ver →"}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
          )} {/* fin !isMobile */}
        </div>

        {/* Modal overlay — Detalle pedido */}
        {selected && (
          <>
            {/* Overlay oscuro */}
            <div
              onClick={() => { setSelected(null); resetDeliveryForm(null) }}
              style={{
                position: 'fixed', inset: 0, zIndex: 40,
                background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
              }}
            />

            {/* Modal */}
            <div style={{
              position: 'fixed', inset: 0, zIndex: 50,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '20px',
            }}>
              <div style={{
                background: '#FAF7F2', border: '1px solid #D8D2C7', borderRadius: 16,
                width: '100%', maxWidth: '700px', maxHeight: '90vh',
                display: 'flex', flexDirection: 'column', overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              }}>
                {/* Header sticky */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '20px 28px', borderBottom: '1px solid #D8D2C7',
                  flexShrink: 0, position: 'sticky', top: 0, background: '#FAF7F2', zIndex: 10,
                }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4, color: '#1B2F4E' }}>Detalle del Pedido</div>
                    <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#F26B4A', fontWeight: 600 }}>Ref: {selected.order_ref}</div>
                  </div>
                  <button
                    onClick={() => { setSelected(null); resetDeliveryForm(null) }}
                    style={{
                      background: 'transparent', border: 'none', color: '#8F97A3',
                      cursor: 'pointer', fontSize: 28, padding: 0, fontFamily: 'inherit',
                      transition: 'color 0.2s', width: 32, height: 32,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#1B2F4E'}
                    onMouseLeave={e => e.currentTarget.style.color = '#8F97A3'}
                  >
                    <Glyph e="✕" size={14} />
                  </button>
                </div>

                {/* Contenido scrolleable */}
                <div style={{
                  overflowY: 'auto', flex: 1, padding: '28px',
                }}>
            {selected.delivery_error && (
              <div style={{
                background: 'rgba(198,40,40,0.1)', border: '1px solid #C62828', borderRadius: 10,
                padding: '14px 16px', marginBottom: 20, color: '#C62828', fontSize: 13, fontWeight: 500,
              }}>
                <strong>Falló la última entrega:</strong> {selected.delivery_error}
              </div>
            )}
            {([
              { label: 'Referencia',    value: selected.order_ref, icon: '🔖' },
              { label: 'Canal',         value: selected.source === 'b2c' ? 'esimruta34.com' : 'Agencia', icon: '📱' },
              ...(selected.source === 'b2b' ? [
                { label: 'Agencia',     value: selected.agencies?.name, icon: '🏢' },
                { label: 'Vendedor',    value: selected.users?.full_name, icon: '👤' },
              ] : [
                { label: 'Método pago', value: selected.payment_method ?? '—', icon: '💳' },
              ]),
              ...(selected.source === 'b2c' ? [
                { label: 'Pago', value: selected.payment_id ? 'Confirmado en Stripe' : 'No completado — el cliente no terminó el pago', icon: '💰' },
                ...(selected.payment_id ? [{ label: 'Payment ID', value: selected.payment_id, icon: '🔗', href: `https://dashboard.stripe.com/payments/${selected.payment_id}` }] : []),
              ] : []),
              { label: 'Tarifa',        value: selected.tariffs?.name, icon: '🏷️' },
              { label: 'Tipo',          value: (selected.type === 'prepago' || selected.type === 'local') ? 'SIM Local' : 'DataOnly', icon: '📦' },
              { label: 'Cliente',       value: `${selected.customer_name} ${selected.customer_lastname}`, icon: '👥' },
              ...(selected.customer_passport ? [{ label: 'Pasaporte',    value: selected.customer_passport, icon: '📄' }] : []),
              ...(selected.customer_dob ? [{ label: 'F. nacimiento', value: formatDateOnly(selected.customer_dob), icon: '🎂' }] : []),
              { label: 'Nacionalidad',  value: selected.customer_nationality, icon: '🌍' },
              { label: 'Email',         value: selected.customer_email, icon: '✉️' },
              { label: 'F. compra',     value: fmtDateTime(selected.created_at), icon: '📅' },
              { label: 'F. activación', value: selected.activation_date ?? 'Inmediata', icon: '⏰' },
              { label: selected.source === 'b2b' ? 'PVP agencia' : 'PVP', value: `US$${selected.pvp_at_time.toFixed(2)}`, icon: '💵' },
              ...(selected.cost_at_time != null ? [{ label: selected.source === 'b2b' ? 'Precio acordado' : 'Coste', value: `US$${selected.cost_at_time.toFixed(2)}`, icon: '💰' }] : []),
              ...(selected.source === 'b2b' ? [
                { label: 'Costo Vodafone', value: selected.vodafone_cost != null ? `US$${selected.vodafone_cost.toFixed(2)}` : 'Sin costo configurado en la tarifa', icon: '📡' },
                ...(selected.vodafone_cost != null && selected.cost_at_time != null ? [{ label: 'Margen RUTA34', value: `US$${(selected.cost_at_time - selected.vodafone_cost).toFixed(2)}`, icon: '📈' }] : []),
              ] : []),
            ] as { label: string; value: string | null | undefined; icon?: string; href?: string }[]).map(r => (
              <div key={r.label} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16, paddingBottom: 14, borderBottom: '1px solid #D8D2C7', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1B2F4E' }}>{r.icon && <Glyph e={r.icon} size={14} />} {r.label}</span>
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14, fontWeight: 500, color: '#F26B4A', wordBreak: 'break-all', textDecoration: 'underline' }}>
                    {r.value} ↗
                  </a>
                ) : (
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#17202A', wordBreak: 'break-all' }}>{r.value || '—'}</span>
                )}
              </div>
            ))}
            <div style={{ borderTop: '1px solid #D8D2C7', paddingTop: 14, marginTop: 4 }}>
              <div style={{ fontSize: 11, color: '#59677C', marginBottom: 8 }}>Estado actual</div>
              <span style={{ background: STATUSES[selected.status]?.bg, color: STATUSES[selected.status]?.color, borderRadius: 6, padding: '4px 12px', fontSize: 12, fontWeight: 700 }}>
                {STATUSES[selected.status]?.label}
              </span>
            </div>

            {/* ── Cadena(s) guardada(s) + reenvío — qr_sent ── */}
            {selected.status === 'qr_sent' && (selected.activation_string || selected.group_count > 1) && (
              <div style={{ borderTop: '1px solid #D8D2C7', paddingTop: 14, marginTop: 14 }}>
                <div style={{ fontSize: 11, color: '#59677C', marginBottom: 6 }}>Cadena de activación enviada</div>
                <div style={{ background: '#fff', border: '1px solid #D8D2C7', borderRadius: 8, padding: '8px 10px', fontSize: 10, fontFamily: 'monospace', color: '#17202A', wordBreak: 'break-all', lineHeight: 1.6 }}>
                  {selected.activation_string}
                </div>
                {selected.confirmation_code && (
                  <div style={{ marginTop: 6, fontSize: 11, color: '#59677C' }}>
                    Código: <span style={{ fontFamily: 'monospace', color: '#1B2F4E', letterSpacing: 3 }}>{selected.confirmation_code}</span>
                  </div>
                )}

                {/* Botón reenvío */}
                <div style={{ marginTop: 14 }}>
                  {resendOk ? (
                    <div style={{ background: 'rgba(31,138,76,0.12)', border: '1px solid rgba(31,138,76,0.3)', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#187A42', fontWeight: 700, textAlign: 'center' }}>
                      Reenviado a {resendEmail || selected.customer_email}
                    </div>
                  ) : (
                    <>
                      {/* Email editable para reenvío */}
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 11, color: '#59677C', marginBottom: 5 }}>Reenviar a</div>
                        <input
                          value={resendEmail}
                          onChange={e => { setResendEmail(e.target.value); setResendError(null) }}
                          type="email"
                          placeholder={selected.customer_email}
                          style={{
                            width: '100%', boxSizing: 'border-box',
                            background: '#fff', borderRadius: 8, padding: '8px 10px', color: '#17202A',
                            fontSize: 12, fontFamily: 'inherit', outline: 'none',
                            border: `1px solid ${resendEmail && resendEmail !== selected.customer_email ? '#92580A' : '#D8D2C7'}`,
                          }}
                        />
                        {resendEmail && resendEmail !== selected.customer_email && (
                          <div style={{ fontSize: 10, color: '#92580A', marginTop: 4 }}>
                            Email diferente al registrado
                          </div>
                        )}
                      </div>

                      {resendError && (
                        <div style={{ background: 'rgba(198,40,40,0.1)', border: '1px solid rgba(198,40,40,0.3)', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#C62828', marginBottom: 8 }}>
                          {resendError}
                        </div>
                      )}
                      <button
                        onClick={handleResend}
                        disabled={resending}
                        style={{
                          width: '100%', padding: '9px 0', borderRadius: 8, border: '1px solid #1B2F4E',
                          background: 'transparent', color: resending ? '#59677C' : '#1B2F4E',
                          fontWeight: 700, fontSize: 12, cursor: resending ? 'not-allowed' : 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {resending ? 'Enviando...' : 'Reenviar email al cliente'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* ── Formulario entrega eSIM — permite entrega en estados "tramitar" ──── */}
            {(selected.status === 'pending_review' || selected.status === 'paid' || selected.status === 'scheduled' || selected.status === 'in_management') && (
              <div style={{ borderTop: '1px solid #D8D2C7', paddingTop: 16, marginTop: 16 }}>
                <div style={{ fontSize: 11, color: '#F26B4A', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
                  {selected.group_count > 1 ? `Entregar ${selected.group_count} eSIMs` : 'Entregar eSIM'}
                </div>

                {/* ── MultiSIM: N slots de activación ─────────────────── */}
                {selected.group_count > 1 && (
                  groupOk ? (
                    <div style={{ background: 'rgba(31,138,76,0.12)', border: '1px solid rgba(31,138,76,0.3)', borderRadius: 10, padding: '14px 16px', fontSize: 13, color: '#187A42', fontWeight: 700, textAlign: 'center' }}>
                      {selected.group_count} QRs enviados a {deliverEmail || selected.customer_email}
                    </div>
                  ) : (
                    <>
                      {/* Email destino */}
                      <div style={{ marginBottom: 14 }}>
                        <div style={{ fontSize: 11, color: '#59677C', marginBottom: 5 }}>Email del cliente</div>
                        <input value={deliverEmail} onChange={e => { setDeliverEmail(e.target.value); setGroupError(null) }} type="email"
                          style={{ width: '100%', boxSizing: 'border-box', background: '#fff', border: `1px solid ${deliverEmail && deliverEmail !== selected.customer_email ? '#92580A' : '#D8D2C7'}`, borderRadius: 8, padding: '8px 10px', color: '#17202A', fontSize: 12, fontFamily: 'inherit', outline: 'none' }} />
                        {deliverEmail && deliverEmail !== selected.customer_email && (
                          <div style={{ fontSize: 10, color: '#92580A', marginTop: 4 }}>Email diferente al registrado</div>
                        )}
                      </div>

                      {/* N slots */}
                      {selected.group_orders.map((o, idx) => {
                        const act  = groupActivations[o.id] ?? ''
                        const code = groupCodes[o.id] ?? ''
                        const parsedAct = parseActivationString(act)
                        const validCode = validateConfirmationCode(code)
                        const slotOk = parsedAct.ok && validCode
                        return (
                          <div key={o.id} style={{ background: slotOk ? 'rgba(31,138,76,0.06)' : '#fff', border: `1px solid ${slotOk ? 'rgba(31,138,76,0.3)' : '#D8D2C7'}`, borderRadius: 10, padding: 12, marginBottom: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                              <span style={{ fontSize: 11, fontWeight: 700, color: slotOk ? '#187A42' : '#F26B4A' }}>eSIM {idx + 1} de {selected.group_count}</span>
                              <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#F26B4A' }}>{o.order_ref}</span>
                            </div>
                            <input value={act} onChange={e => { setGroupActivations(p => ({ ...p, [o.id]: e.target.value })); setGroupError(null) }}
                              placeholder="1$servidor$CÓDIGO" style={{ width: '100%', boxSizing: 'border-box', background: '#fff', border: `1px solid ${act && !parsedAct.ok ? '#C62828' : act && parsedAct.ok ? '#187A42' : '#D8D2C7'}`, borderRadius: 7, padding: '7px 9px', color: '#17202A', fontSize: 11, fontFamily: 'monospace', outline: 'none', marginBottom: 6 }} />
                            <input value={code} onChange={e => { setGroupCodes(p => ({ ...p, [o.id]: e.target.value })); setGroupError(null) }}
                              placeholder="Código (4-8 dígitos)" maxLength={8} style={{ width: '100%', boxSizing: 'border-box', background: '#fff', border: `1px solid ${code && !validCode ? '#C62828' : code && validCode ? '#187A42' : '#D8D2C7'}`, borderRadius: 7, padding: '7px 9px', color: '#17202A', fontSize: 12, fontFamily: 'monospace', letterSpacing: 3, outline: 'none' }} />
                          </div>
                        )
                      })}

                      {/* Progreso */}
                      {(() => {
                        const filled = selected.group_orders.filter(o => parseActivationString(groupActivations[o.id] ?? '').ok && validateConfirmationCode(groupCodes[o.id] ?? '')).length
                        const allReady = filled === selected.group_count
                        return (
                          <>
                            <div style={{ fontSize: 12, color: allReady ? '#187A42' : '#59677C', marginBottom: 10, fontWeight: 700 }}>
                              {allReady ? <Glyph e="✅" size={14} /> : <Glyph e="⏳" size={14} />} {filled} de {selected.group_count} eSIMs cargadas
                            </div>
                            {groupError && <div style={{ background: 'rgba(198,40,40,0.1)', border: '1px solid rgba(198,40,40,0.3)', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#C62828', marginBottom: 10 }}>{groupError}</div>}
                            <button onClick={handleGroupDeliver} disabled={!allReady || groupDelivering}
                              style={{ width: '100%', padding: '10px 0', borderRadius: 8, border: 'none', background: allReady && !groupDelivering ? '#F26B4A' : '#D8D2C7', color: allReady && !groupDelivering ? '#1B2F4E' : '#59677C', fontWeight: 700, fontSize: 13, cursor: allReady && !groupDelivering ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}>
                              {groupDelivering ? 'Generando QRs...' : `Generar y enviar ${selected.group_count} eSIMs →`}
                            </button>
                          </>
                        )
                      })()}
                    </>
                  )
                )}

                {/* ── Single: formulario existente ─────────────────────── */}
                {selected.group_count === 1 && (<>

                {deliverOk ? (
                  <div style={{ background: 'rgba(31,138,76,0.12)', border: '1px solid rgba(31,138,76,0.3)', borderRadius: 10, padding: '14px 16px', fontSize: 13, color: '#187A42', fontWeight: 700, textAlign: 'center' }}>
                    QR enviado a {deliverEmail || selected.customer_email}
                  </div>
                ) : (
                  <>
                    {/* Email destino — editable */}
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 11, color: '#59677C', marginBottom: 5 }}>Email del cliente</div>
                      <input
                        value={deliverEmail}
                        onChange={e => { setDeliverEmail(e.target.value); setDeliverError(null) }}
                        type="email"
                        placeholder={selected.customer_email}
                        style={{
                          width: '100%', boxSizing: 'border-box',
                          background: '#fff', borderRadius: 8, padding: '8px 10px', color: '#17202A',
                          fontSize: 12, fontFamily: 'inherit', outline: 'none',
                          border: `1px solid ${deliverEmail && deliverEmail !== selected.customer_email ? '#92580A' : '#D8D2C7'}`,
                        }}
                      />
                      {deliverEmail && deliverEmail !== selected.customer_email && (
                        <div style={{ fontSize: 10, color: '#92580A', marginTop: 4 }}>
                          Enviando a un email diferente al registrado. Verificá antes de continuar.
                        </div>
                      )}
                    </div>

                    {/* Cadena de activación */}
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 11, color: '#59677C', marginBottom: 5 }}>Cadena de activación</div>
                      <input
                        value={activation}
                        onChange={e => { setActivation(e.target.value); setDeliverError(null) }}
                        placeholder="1$servidor$CÓDIGO"
                        style={{
                          width: '100%', boxSizing: 'border-box',
                          background: '#fff', border: `1px solid ${activation && !activationParsed.ok ? '#C62828' : activation && activationParsed.ok ? '#187A42' : '#D8D2C7'}`,
                          borderRadius: 8, padding: '8px 10px', color: '#17202A',
                          fontSize: 11, fontFamily: 'monospace', outline: 'none',
                        }}
                      />
                      {activation && !activationParsed.ok && (
                        <div style={{ fontSize: 10, color: '#C62828', marginTop: 4, lineHeight: 1.4 }}>
                          {activationParsed.error}
                        </div>
                      )}
                      {activation && activationParsed.ok && (
                        <div style={{ fontSize: 10, color: '#187A42', marginTop: 4 }}>
                          SM-DP+: {activationParsed.data.smdp}
                        </div>
                      )}
                    </div>

                    {/* Código de confirmación */}
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ fontSize: 11, color: '#59677C', marginBottom: 5 }}>Código de confirmación</div>
                      <input
                        value={confirmation}
                        onChange={e => { setConfirmation(e.target.value); setDeliverError(null) }}
                        placeholder="106129"
                        maxLength={8}
                        style={{
                          width: '100%', boxSizing: 'border-box',
                          background: '#fff', border: `1px solid ${confirmation && !confirmationValid ? '#C62828' : confirmation && confirmationValid ? '#187A42' : '#D8D2C7'}`,
                          borderRadius: 8, padding: '8px 10px', color: '#17202A',
                          fontSize: 13, fontFamily: 'monospace', letterSpacing: 4, outline: 'none',
                        }}
                      />
                      {confirmation && !confirmationValid && (
                        <div style={{ fontSize: 10, color: '#C62828', marginTop: 4 }}>Deben ser 4-8 dígitos numéricos</div>
                      )}
                    </div>

                    {/* Error del servidor */}
                    {deliverError && (
                      <div style={{ background: 'rgba(198,40,40,0.1)', border: '1px solid rgba(198,40,40,0.3)', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#C62828', marginBottom: 12 }}>
                        {deliverError}
                      </div>
                    )}

                    <button
                      onClick={handleDeliver}
                      disabled={!canDeliver}
                      style={{
                        width: '100%', padding: '10px 0', borderRadius: 8, border: 'none',
                        background: canDeliver ? '#F26B4A' : '#D8D2C7',
                        color: canDeliver ? '#1B2F4E' : '#59677C',
                        fontWeight: 700, fontSize: 13, cursor: canDeliver ? 'pointer' : 'not-allowed',
                        fontFamily: 'inherit', transition: 'background 0.15s',
                      }}
                    >
                      {delivering ? 'Generando QR y enviando...' : 'Generar QR y enviar al cliente →'}
                    </button>
                  </>
                )}
                </>)} {/* cierre group_count === 1 */}
              </div>
            )}
                </div> {/* cierre contenido scrolleable */}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal de confirmación para pedidos programados */}
      {showScheduledWarning && selected && selected.activation_date && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', border: '1px solid #D8D2C7', borderRadius: 12, padding: 24, maxWidth: 400, textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 16 }}><Glyph e="⚠️" size={20} /></div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12, color: '#1B2F4E' }}>Cuidado</h3>
            <p style={{ color: '#59677C', fontSize: 14, marginBottom: 16, lineHeight: 1.6 }}>
              Aún no es la fecha programada de esta eSIM
              <br />
              <strong style={{ color: '#F26B4A' }}>{selected.activation_date}</strong>
            </p>
            <p style={{ color: '#59677C', fontSize: 13, marginBottom: 24, lineHeight: 1.5 }}>
              ¿Desea activar de igual forma? Se activará la eSIM inmediatamente.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => setShowScheduledWarning(false)}
                style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid #D8D2C7', background: 'transparent', color: '#59677C', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
                Cancelar
              </button>
              <button onClick={() => executeDeliver()}
                style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#F26B4A', color: '#1B2F4E', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Anulación excepcional: motivo obligatorio, devuelve el saldo a la agencia */}
      {voidTarget && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(6,12,24,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="void-title" style={{ background: '#fff', borderRadius: 16, maxWidth: 480, width: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 id="void-title" style={{ margin: 0, fontFamily: "var(--font-sans)", fontWeight: 800, fontSize: 24, color: '#1B2F4E' }}>Anular pedido</h3>
            <div style={{ fontSize: 13, color: '#59677C' }}>{voidTarget.order_ref} · {voidTarget.agencies?.name} · {voidTarget.tariffs?.name}</div>
            <div role="alert" style={{ background: 'rgba(180,35,24,0.08)', color: '#C62828', borderRadius: 10, padding: '10px 12px', fontSize: 13 }}>
              <strong>Excepción.</strong> {voidTarget.cost_at_time != null ? `Si la agencia es prepago se devolverán US$${voidTarget.cost_at_time.toFixed(2)} a su wallet, ` : ''}incluso con el QR ya enviado. El motivo queda registrado.
            </div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#59677C' }}>Motivo (obligatorio, mínimo 10 caracteres)
              <input autoFocus value={voidReason} onChange={e => setVoidReason(e.target.value)} placeholder="Ej.: error de la línea confirmado con Vodafone"
                style={{ display: 'block', marginTop: 4, width: '100%', boxSizing: 'border-box', minHeight: 44, padding: '10px 12px', border: '1.5px solid #D8D2C7', borderRadius: 8, fontSize: 14, fontFamily: 'inherit' }} />
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button disabled={voiding} onClick={() => setVoidTarget(null)} style={{ minHeight: 44, padding: '0 16px', borderRadius: 8, border: '1.5px solid #D8D2C7', background: 'transparent', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>Volver</button>
              <button disabled={voiding || voidReason.trim().length < 10} onClick={handleVoid} style={{ minHeight: 44, padding: '0 16px', borderRadius: 8, border: 'none', background: '#C62828', color: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit', opacity: (voiding || voidReason.trim().length < 10) ? 0.5 : 1 }}>
                {voiding ? 'Anulando…' : 'Anular y devolver saldo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
