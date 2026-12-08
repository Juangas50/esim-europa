'use client'

import { useState } from 'react'
import Logo from "@/components/ui/Logo"
import Glyph from "@/components/ui/Glyph"
import { login, resetPassword } from './actions'
import Image from 'next/image'

// HORIZONTE BRANDBOOK
const C = {
  navyProfundo: '#1B2F4E',
  navyMedio: '#364863',
  dorado: '#F26B4A',
  doradoClaro: '#D8644A',
  crema: '#FAF7F2',
  cremaOscuro: '#D8D2C7',
  textoOscuro: '#17202A',
  textoMedio: '#59677C',
  textoBajo: '#8F97A3',
  error: '#C62828',
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetMode, setResetMode] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const form = new FormData(e.currentTarget)
    const result = await login(form)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  async function handleReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    await resetPassword(form)
    setResetSent(true)
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: C.navyProfundo,
      padding: 20, fontFamily: "var(--font-sans)"
    }}>
      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>

        {/* Logo Section */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}><Logo variant="negative" className="h-12" /><div style={{ fontSize: 11, letterSpacing: 4, color: "#FAF7F2", textTransform: "uppercase", fontWeight: 800 }}>Partner Portal</div></div>
          </div>

          <div style={{ height: 2, background: "#F26B4A", margin: '16px 0' }} />

          <p style={{ color: "rgba(250,247,242,0.78)", fontSize: 13, marginTop: 16, fontWeight: 500 }}>Acceso exclusivo a partners RUTA34</p>
        </div>

        {/* Card */}
        <div style={{ background: C.crema, border: `2px solid ${C.cremaOscuro}`, borderRadius: 16, padding: 40, backdropFilter: 'blur(10px)' }}>

          {!resetMode ? (
            <>
              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label htmlFor="login-email" style={{ fontSize: 12, color: C.textoMedio, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Email</label>
                  <input id="login-email" name="email" type="email" placeholder="tu@agencia.com" required
                    style={{ background: '#fff', border: `1px solid ${C.cremaOscuro}`, borderRadius: 8, padding: '12px 14px', color: C.textoOscuro, fontSize: 14, outline: 'none', fontFamily: 'inherit', transition: 'all 0.2s ease' }}
                    onFocus={(e) => e.currentTarget.style.borderColor = C.dorado}
                    onBlur={(e) => e.currentTarget.style.borderColor = C.cremaOscuro}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label htmlFor="login-password" style={{ fontSize: 12, color: C.textoMedio, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Contraseña</label>
                  <input id="login-password" name="password" type="password" placeholder="••••••••" required
                    style={{ background: '#fff', border: `1px solid ${C.cremaOscuro}`, borderRadius: 8, padding: '12px 14px', color: C.textoOscuro, fontSize: 14, outline: 'none', fontFamily: 'inherit', transition: 'all 0.2s ease' }}
                    onFocus={(e) => e.currentTarget.style.borderColor = C.dorado}
                    onBlur={(e) => e.currentTarget.style.borderColor = C.cremaOscuro}
                  />
                </div>

                {error && (
                  <div style={{ background: `rgba(198,40,40,0.1)`, border: `1px solid ${C.error}`, borderRadius: 8, padding: '12px 14px', color: C.error, fontSize: 13, fontWeight: 500 }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading}
                  style={{ background: C.dorado, color: '#17202A', border: 'none', borderRadius: 9, padding: '14px 28px', fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: 8, transition: 'all 0.2s ease', fontFamily: 'inherit' }}
                  onMouseEnter={(e) => !loading && (e.currentTarget.style.background = '#D8644A')}
                  onMouseLeave={(e) => e.currentTarget.style.background = C.dorado}
                >
                  {loading ? 'Ingresando...' : 'Ingresar al portal'}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: 18 }}>
                <button type="button" onClick={() => setResetMode(true)}
                  style={{ color: C.navyProfundo, fontSize: 13, cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', background: 'none', border: 0, padding: 0, fontFamily: 'inherit' }}>
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </>
          ) : (
            <>
              {!resetSent ? (
                <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: C.navyProfundo, marginBottom: 8, fontFamily: "var(--font-sans)" }}>Recuperar contraseña</div>
                  <div style={{ fontSize: 14, color: C.textoMedio, lineHeight: 1.6 }}>
                    Ingresá tu email y te enviamos un link para crear una nueva contraseña.
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <label htmlFor="recover-email" style={{ fontSize: 12, color: C.textoMedio, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Email</label>
                    <input id="recover-email" name="email" type="email" placeholder="tu@agencia.com" required
                      style={{ background: '#fff', border: `1px solid ${C.cremaOscuro}`, borderRadius: 8, padding: '12px 14px', color: C.textoOscuro, fontSize: 14, outline: 'none', fontFamily: 'inherit', transition: 'all 0.2s ease' }}
                      onFocus={(e) => e.currentTarget.style.borderColor = C.dorado}
                      onBlur={(e) => e.currentTarget.style.borderColor = C.cremaOscuro}
                    />
                  </div>
                  <button type="submit" disabled={loading}
                    style={{ background: C.dorado, color: '#17202A', border: 'none', borderRadius: 9, padding: '14px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', fontFamily: 'inherit' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#D8644A'}
                    onMouseLeave={(e) => e.currentTarget.style.background = C.dorado}
                  >
                    {loading ? 'Enviando...' : 'Enviar link de recuperación'}
                  </button>
                </form>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}><Glyph e="✉️" size={20} /></div>
                  <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 8, color: C.navyProfundo, fontFamily: "var(--font-sans)" }}>Revisá tu email</div>
                  <div style={{ color: C.textoMedio, fontSize: 14, lineHeight: 1.6 }}>
                    Te enviamos un link para restablecer tu contraseña. Revisa tu bandeja de entrada.
                  </div>
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 20 }}>
                <span onClick={() => { setResetMode(false); setResetSent(false) }}
                  style={{ color: C.navyProfundo, fontSize: 13, cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}>
                  ← Volver al login
                </span>
              </div>
            </>
          )}
        </div>

        <p style={{ textAlign: 'center', color: "rgba(250,247,242,0.78)", fontSize: 12, marginTop: 28, letterSpacing: 0.5, fontWeight: 500 }}>
          ¿Sin acceso? Contactá a tu ejecutivo de cuenta RUTA34
        </p>
      </div>
    </div>
  )
}
