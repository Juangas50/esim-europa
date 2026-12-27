'use client'

import { usePathname, useRouter } from 'next/navigation'
import Glyph from "@/components/ui/Glyph"
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/admin/dashboard', icon: '▦', label: 'Dashboard' },
  { href: '/admin/pedidos',   icon: '📦', label: 'Pedidos'   },
  { href: '/admin/agencias',  icon: '🏢', label: 'Agencias'  },
  { href: '/admin/tarifas',   icon: '🏷',  label: 'Tarifas'   },
]

export default function MobileBottomNav() {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav
      className="flex md:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 30, // por debajo de los modales (40+) para no tapar sus botones
        background: '#1B2F4E',
        borderTop: '1px solid #364863',
        alignItems: 'stretch',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {NAV.map(({ href, icon, label }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return (
          <button
            key={href}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => router.push(href)}
            style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              padding: '10px 4px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              color: active ? '#FAF7F2' : 'rgba(250,247,242,0.72)',
              transition: 'color 150ms ease',
            }}
          >
            <Glyph e={icon} size={22} />
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, letterSpacing: 0.3 }}>{label}</span>
            {active && (
              <span style={{
                position: 'absolute',
                top: 0,
                width: 28,
                height: 2,
                background: '#F26B4A',
                borderRadius: '0 0 2px 2px',
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
