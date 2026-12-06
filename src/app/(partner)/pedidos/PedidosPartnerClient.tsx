'use client'

import { useState } from 'react'
import Glyph from "@/components/ui/Glyph"
import { useRouter } from 'next/navigation'
import { useWindowSize } from '@/hooks/useWindowSize'
import { motion } from 'framer-motion'
import CancelOrderButton from '@/components/partner/CancelOrderButton'
import { ORDER_STATUS_LABELS, usd } from '@/lib/wallet'
import { fmtDateTime } from '@/lib/format'

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

const STATUSES = ORDER_STATUS_LABELS

export default function PedidosPartnerClient({ orders, prepaid }: { orders: any[]; prepaid: boolean }) {
  const router = useRouter()
  const { isMobile } = useWindowSize()
  const [search, setSearch] = useState('')

  const filtered = orders.filter(o =>
    `${o.customer_name} ${o.customer_lastname} ${o.order_ref}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
      {/* Header + Search */}
      <motion.div className="flex gap-3 mb-6 justify-between items-center flex-wrap" initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
        <div className="relative flex-1 min-w-[180px] max-w-[320px]">
          <input
            placeholder="Buscar por cliente o referencia…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border border-[var(--color-line)] rounded-lg px-4 py-2 pl-9 text-sm text-[#1B2F4E] placeholder-[var(--color-ink-2)] outline-none transition-all hover:border-[var(--color-coral)] focus:border-[var(--color-coral)] focus:ring-1 focus:ring-[var(--color-coral)]/30"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-2)]"><Glyph e="🔍" size={20} /></span>
        </div>
        <motion.button
          onClick={() => router.push('/pedidos/nuevo')}
         
          whileTap={{ scale: 0.98 }}
          className="bg-[var(--color-coral)] hover:bg-[var(--color-coral-hover)] text-[var(--color-navy)] font-bold text-sm px-5 py-2 rounded-lg transition-colors"
        >
          + Nuevo pedido
        </motion.button>
      </motion.div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <motion.div
          className="bg-white border border-[var(--color-line)] rounded-2xl p-10 text-center" style={{ color: '#59677C' }}
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
        >
          {orders.length === 0 ? 'Todavía no hiciste ningún pedido.' : 'No se encontraron resultados.'}
        </motion.div>
      ) : isMobile ? (
        /* Mobile Cards */
        <motion.div className="flex flex-col gap-3" initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } }}>
          {filtered.map((o, idx) => {
            const st = STATUSES[o.status] || STATUSES.pending_review
            return (
              <motion.div
                key={o.id}
                className="bg-white border border-[var(--color-line)] rounded-xl p-4"
                variants={{ hidden: { y: 8, opacity: 0 }, show: { y: 0, opacity: 1, transition: { ease: EASE_OUT } } }}
                whileHover={{ y: -2, transition: { duration: 0.2, ease: EASE_OUT } }}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-bold text-sm text-[var(--color-navy)]">{o.customer_name} {o.customer_lastname}</div>
                    <div className="text-xs text-[var(--color-ink-2)] mt-1">{o.customer_email}</div>
                    <div className="text-[11px] text-[var(--color-ink-3)] mt-0.5" suppressHydrationWarning>{fmtDateTime(o.created_at)}{o.seller_name ? ` · Vendió: ${o.seller_name}` : ''}</div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-md flex-shrink-0 ml-2" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                </div>
                <div className="flex gap-2 items-center flex-wrap text-xs">
                  <span className="font-mono text-[var(--color-ink-2)]">{o.order_ref}</span>
                  <span className="text-[var(--color-coral)]">·</span>
                  <span className="text-[var(--color-navy)]">{o.tariffs?.name}</span>
                  <span className="px-2 py-1 rounded text-[10px] font-bold" style={{ background: o.type === 'prepago' ? 'rgba(242,107,74,0.1)' : 'rgba(5,150,105,0.1)', color: o.type === 'prepago' ? '#F26B4A' : '#1F8A4C' }}>
                    {o.type === 'prepago' ? 'Prepago' : 'DataOnly'}
                  </span>
                  {o.activation_date && <span className="text-[var(--color-ink-2)]">{o.activation_date}</span>}
                </div>
                <div className="flex justify-between items-center gap-3 mt-3">
                  <span className="text-xs text-[var(--color-ink-2)] tabular-nums">Tu precio {usd(o.cost_at_time)} · PVP {usd(o.pvp_at_time)}</span>
                  <CancelOrderButton orderId={o.id} orderRef={o.order_ref} status={o.status} customer={`${o.customer_name} ${o.customer_lastname}`} tariffName={o.tariffs?.name ?? ''} refundAmount={prepaid ? Number(o.cost_at_time) : null} />
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      ) : (
        /* Desktop Table */
        <motion.div
          className="bg-white border border-[var(--color-line)] rounded-2xl overflow-x-auto"
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
        >
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-line)]">
                {['Ref', 'Cliente', 'Tarifa', 'Activación', 'Tu precio', 'Tu PVP', 'Estado', 'Acción'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--color-ink-2)]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((o, i) => {
                const st = STATUSES[o.status] || STATUSES.pending_review
                return (
                  <motion.tr
                    key={o.id}
                    className={`${i < filtered.length - 1 ? 'border-b border-[var(--color-line)]' : ''} hover:bg-[#FAF7F2] transition-colors`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <td className="px-4 py-3 text-xs font-mono text-[var(--color-ink-2)]">{o.order_ref}<span className="block font-sans text-[11px] text-[var(--color-ink-3)]" suppressHydrationWarning>{fmtDateTime(o.created_at)}</span></td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-sm text-[var(--color-navy)]">{o.customer_name} {o.customer_lastname}</div>
                      <div className="text-xs text-[var(--color-ink-2)]">{o.customer_email}</div>
                      {o.seller_name && <div className="text-[11px] text-[var(--color-ink-3)]">Vendió: {o.seller_name}</div>}
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--color-navy)]">{o.tariffs?.name}<span className="block text-[11px] text-[var(--color-ink-2)]">{o.type === 'prepago' ? 'Prepago' : 'DataOnly'}</span></td>
                    <td className="px-4 py-3 text-sm text-[var(--color-ink-2)]">{o.activation_date || 'Cliente activa'}</td>
                    <td className="px-4 py-3 text-sm tabular-nums">{usd(o.cost_at_time)}</td>
                    <td className="px-4 py-3 text-sm tabular-nums text-[var(--color-ink-2)]">{usd(o.pvp_at_time)}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold px-3 py-1 rounded" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <CancelOrderButton orderId={o.id} orderRef={o.order_ref} status={o.status} customer={`${o.customer_name} ${o.customer_lastname}`} tariffName={o.tariffs?.name ?? ''} refundAmount={prepaid ? Number(o.cost_at_time) : null} />
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </motion.div>
      )}
    </motion.div>
  )
}
