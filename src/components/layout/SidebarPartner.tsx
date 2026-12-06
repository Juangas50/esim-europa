'use client'

import { useState } from 'react'
import Logo from "@/components/ui/Logo"
import Glyph from "@/components/ui/Glyph"
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useWindowSize } from '@/hooks/useWindowSize'

const NAV_BASE = [
  { href: '/pedidos/nuevo', icon: '➕', label: 'Nuevo pedido' },
  { href: '/pedidos',       icon: '📦', label: 'Mis pedidos' },
  { href: '/facturas',      icon: '🧾', label: 'Mis facturas' },
]
// El wallet solo existe para agencias prepago: las postpago no lo ven en el menú.
const NAV_WALLET = { href: '/wallet', icon: '💳', label: 'Mi wallet' }

// HORIZONTE BRANDBOOK
const C = {
  navyProfundo: '#1B2F4E',
  navyMedio: '#364863',
  dorado: '#F26B4A',
  doradoClaro: '#D8644A',
  crema: '#FAF7F2',
  cremaOscuro: '#D8D2C7',
  textoOscuro: '#17202A',
  textoMedio: 'rgba(250,247,242,0.72)',
  textoBajo: '#8F97A3',
}

export default function SidebarPartner({ agencyName, showWallet = false }: { agencyName: string; showWallet?: boolean }) {
  const NAV = showWallet ? [NAV_BASE[0], NAV_BASE[1], NAV_WALLET, NAV_BASE[2]] : NAV_BASE
  const { isMobile } = useWindowSize()
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  function navigate(href: string) {
    router.push(href)
    setOpen(false)
  }

  if (isMobile) {
    return (
      <>
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 52, zIndex: 100, background: C.navyProfundo, borderBottom: `1px solid ${C.navyMedio}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' }}>
          <Logo variant="negative" className="h-7" />
          <button onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, cursor: 'pointer', padding: 4, lineHeight: 1, fontFamily: 'inherit' }}>
            <Glyph e={open ? "✕" : "☰"} size={24} />
          </button>
        </div>

        {open && (
          <div style={{ position: 'fixed', top: 52, left: 0, right: 0, bottom: 0, zIndex: 99, background: C.navyProfundo, display: 'flex', flexDirection: 'column', padding: '12px 10px' }}>
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {NAV.map(({ href, icon, label }) => {
                const active = pathname === href
                return (
                  <button key={href} onClick={() => navigate(href)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', width: '100%', background: active ? `rgba(242,107,74,0.15)` : 'transparent', border: active ? `1px solid ${C.dorado}` : '1px solid transparent', color: active ? C.dorado : C.textoMedio, fontWeight: active ? 700 : 400, fontSize: 15, transition: 'all 0.2s ease' }}>
                    <Glyph e={icon} size={19} />{label}
                  </button>
                )
              })}
            </nav>
            <div style={{ borderTop: `1px solid ${C.navyMedio}`, paddingTop: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: 'inherit' }}>Portal Partner</div>
              <div style={{ fontSize: 11, color: C.textoMedio, marginTop: 2, fontFamily: 'inherit' }}>{agencyName}</div>
              <button onClick={handleLogout} style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 7, color: C.textoMedio, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit', padding: 0, transition: 'color 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.color = C.dorado} onMouseLeave={(e) => e.currentTarget.style.color = C.textoMedio}>
                ↩ Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <div style={{ width: 210, background: C.navyProfundo, borderRight: `1px solid ${C.navyMedio}`, display: 'flex', flexDirection: 'column', height: '100vh', position: 'fixed', top: 0, left: 0, flexShrink: 0, zIndex: 50, overflow: 'hidden' }}>
      <div style={{ padding: '22px 20px 18px', borderBottom: `1px solid ${C.navyMedio}`, flexShrink: 0 }}>
        <Logo variant="negative" className="h-8" />
        <div style={{ marginTop: 10, background: `rgba(242,107,74,0.2)`, border: `1px solid ${C.dorado}`, borderRadius: 5, padding: '3px 8px', display: 'inline-block' }}>
          <span style={{ color: C.dorado, fontSize: 9, fontWeight: 800, letterSpacing: 1.5, fontFamily: 'inherit' }}>PARTNER</span>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 3, overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV.map(({ href, icon, label }) => {
          const active = pathname === href || (href === '/pedidos' && pathname === '/pedidos')
          return (
            <button key={href} onClick={() => router.push(href)} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 12px', borderRadius: 9, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', background: active ? `rgba(242,107,74,0.15)` : 'transparent', border: active ? `1px solid ${C.dorado}` : '1px solid transparent', color: active ? C.dorado : C.textoMedio, fontWeight: active ? 700 : 400, fontSize: 13, transition: 'all 0.2s ease' }}>
              <Glyph e={icon} size={17} />{label}
            </button>
          )
        })}
      </nav>

      <div style={{ padding: '14px 18px', borderTop: `1px solid ${C.navyMedio}`, flexShrink: 0, background: C.navyProfundo, zIndex: 10, position: 'relative' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: 'inherit' }}>Portal Partner</div>
        <div style={{ fontSize: 11, color: C.textoMedio, marginTop: 2, fontFamily: 'inherit' }}>{agencyName}</div>
        <button onClick={handleLogout} style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 7, color: C.textoMedio, background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontFamily: 'inherit', padding: 0, transition: 'color 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.color = C.dorado} onMouseLeave={(e) => e.currentTarget.style.color = C.textoMedio}>
          ↩ Cerrar sesión
        </button>
      </div>
    </div>
  )
}
