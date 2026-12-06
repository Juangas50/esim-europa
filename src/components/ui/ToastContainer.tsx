'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, WarningCircle, Info } from '@phosphor-icons/react'

type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' }

// Los toasts comunican estado: verde = confirmación real, rojo = error, navy = info.
// El color de marca (coral) nunca sustituye a un estado semántico.
const COLORS = {
  success: { accent: '#1F8A4C', Icon: CheckCircle },
  error:   { accent: '#C62828', Icon: WarningCircle },
  info:    { accent: '#1B2F4E', Icon: Info },
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const handler = (e: Event) => {
      const { message, type = 'success' } = (e as CustomEvent).detail
      const id = Date.now()
      setToasts(prev => [...prev, { id, message, type }])
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
    }
    window.addEventListener('show-toast', handler)
    return () => window.removeEventListener('show-toast', handler)
  }, [])

  return (
    <div style={{
      position: 'fixed',
      bottom: 88, // por encima de la bottom nav mobile
      right: 16,
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      pointerEvents: 'none',
      maxWidth: 300,
    }}>
      <AnimatePresence>
        {toasts.map(t => {
          const c = COLORS[t.type]
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 48, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 48, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              style={{
                background: '#FFFFFF',
                border: '1px solid #D8D2C7',
                borderLeft: `4px solid ${c.accent}`,
                borderRadius: 6,
                padding: '10px 14px',
                fontSize: 13,
                fontWeight: 600,
                color: '#17202A',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 6px 16px -8px rgba(27,47,78,0.28)',
                pointerEvents: 'auto',
                fontFamily: 'var(--font-inter), Inter, Arial, sans-serif',
              }}
            >
              <c.Icon size={18} weight="fill" color={c.accent} aria-hidden />
              <span>{t.message}</span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
