'use client'

import { useState } from 'react'
import Logo from "@/components/ui/Logo"
import Glyph from "@/components/ui/Glyph"
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function CambiarContrasenaBienvenidaClient({ userName }: { userName: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    // Validaciones
    if (!newPassword || newPassword.length < 8) {
      setError('La contraseña debe tener mínimo 8 caracteres')
      return
    }

    if (!/[A-Z]/.test(newPassword)) {
      setError('La contraseña debe contener al menos una mayúscula')
      return
    }

    if (!/[0-9]/.test(newPassword)) {
      setError('La contraseña debe contener al menos un número')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateError) {
        setError(updateError.message)
        return
      }

      // Limpiar el flag en la DB
      const { error: dbError } = await supabase
        .from('users')
        .update({ must_change_password: false })
        .eq('id', (await supabase.auth.getUser()).data.user?.id)

      if (dbError) {
        console.error('DB error:', dbError)
      }

      // Redirigir al dashboard
      router.push('/admin/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cambiar contraseña')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1B2F4E',
        padding: '20px',
      }}
    >
      <div
        style={{
          maxWidth: 480,
          width: '100%',
          background: '#FAF7F2',
          borderRadius: 16,
          padding: 32,
          boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: 'center' }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo variant="negative" className="h-10" /></div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1B2F4E', margin: '0 0 8px' }}>
            ¡Bienvenido, {userName}!
          </h1>
          <p style={{ fontSize: 14, color: '#59677C', margin: 0, lineHeight: 1.5 }}>
            Por seguridad, establece una nueva contraseña personal antes de continuar.
          </p>
        </div>

        {/* Aviso */}
        <div
          style={{
            background: 'rgba(242,107,74,0.08)',
            border: '1px solid rgba(242,107,74,0.25)',
            borderRadius: 10,
            padding: '14px 16px',
            marginBottom: 24,
            fontSize: 13,
            color: '#555',
            lineHeight: 1.6,
          }}
        >
          <strong style={{ color: '#F26B4A' }}>Requisitos de contraseña:</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
            <li>Mínimo 8 caracteres</li>
            <li>Al menos una mayúscula (A-Z)</li>
            <li>Al menos un número (0-9)</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Nueva contraseña */}
          <div>
            <label
              htmlFor="newPassword"
              style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 600,
                color: '#1B2F4E',
                marginBottom: 6,
              }}
            >
              Nueva contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="newPassword"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%',
                  padding: '11px 40px 11px 14px',
                  fontSize: 14,
                  border: '1px solid #D8D2C7',
                  borderRadius: 8,
                  background: '#fff',
                  color: '#17202A',
                  boxSizing: 'border-box',
                  fontFamily: 'monospace',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#59677C',
                  fontSize: 16,
                }}
              >
                <Glyph e={showPassword ? "🙈" : "👁️"} size={18} />
              </button>
            </div>
          </div>

          {/* Confirmar contraseña */}
          <div>
            <label
              htmlFor="confirmPassword"
              style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 600,
                color: '#1B2F4E',
                marginBottom: 6,
              }}
            >
              Confirmar contraseña
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                padding: '11px 14px',
                fontSize: 14,
                border: '1px solid #D8D2C7',
                borderRadius: 8,
                background: '#fff',
                color: '#17202A',
                boxSizing: 'border-box',
                fontFamily: 'monospace',
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                background: 'rgba(198,40,40,0.1)',
                border: '1px solid rgba(198,40,40,0.25)',
                borderRadius: 8,
                padding: '12px 14px',
                fontSize: 13,
                color: '#C62828',
              }}
            >
              {error}
            </div>
          )}

          {/* Botón */}
          <button
            type="submit"
            disabled={loading || !newPassword || !confirmPassword}
            style={{
              background: '#F26B4A',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '12px 20px',
              fontSize: 14,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading || !newPassword || !confirmPassword ? 0.6 : 1,
              transition: 'all 0.2s',
              marginTop: 8,
            }}
            onMouseEnter={(e) => {
              if (!loading && newPassword && confirmPassword) {
                e.currentTarget.style.background = '#D8644A'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#F26B4A'
            }}
          >
            {loading ? '⏳ Actualizando...' : 'Establecer contraseña'}
          </button>
        </form>

        <p style={{ fontSize: 12, color: '#999', textAlign: 'center', margin: '20px 0 0' }}>
          Esta acción es obligatoria en tu primer acceso
        </p>
      </div>
    </div>
  )
}
