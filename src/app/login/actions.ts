'use server'

import { createAdminClient, createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { sendPasswordResetEmail } from '@/lib/resend'
import crypto from 'crypto'

// ── Rate limiting en memoria (P2-05) ─────────────────────────────────────────
// Funciona por instancia serverless. Para producción con tráfico alto,
// migrar a Upstash Redis o Vercel KV.
const loginAttempts = new Map<string, { count: number; resetAt: number }>()
const MAX_ATTEMPTS  = 5
const WINDOW_MS     = 15 * 60 * 1000  // 15 minutos

function isLoginRateLimited(ip: string): boolean {
  const now  = Date.now()
  const entry = loginAttempts.get(ip)

  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  if (entry.count >= MAX_ATTEMPTS) return true
  entry.count++
  return false
}

function resetLoginAttempts(ip: string) {
  loginAttempts.delete(ip)
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function login(formData: FormData) {
  const headersList = await headers()
  const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

  if (isLoginRateLimited(ip)) {
    return { error: 'Demasiados intentos. Esperá 15 minutos.' }
  }

  const email    = String(formData.get('email') ?? '').trim().toLowerCase().slice(0, 254)
  const password = String(formData.get('password') ?? '').slice(0, 128)

  if (!EMAIL_RE.test(email) || !password) {
    return { error: 'Email o contraseña incorrectos' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    // Solo en desarrollo: el mensaje al usuario es genérico a propósito, pero para depurar en local
    // hace falta saber el motivo real (credenciales, conexión, URL/clave de Supabase equivocadas…).
    if (process.env.NODE_ENV !== 'production') {
      console.error('[login] signInWithPassword falló:', error.message, '| status:', error.status, '| Supabase:', process.env.NEXT_PUBLIC_SUPABASE_URL)
    }
    return { error: 'Email o contraseña incorrectos' }
  }

  // Login exitoso — limpiar intentos
  resetLoginAttempts(ip)

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user!.id)
    .single()

  if (profile?.role === 'admin') {
    redirect('/admin/dashboard')
  } else {
    redirect('/pedidos/nuevo')
  }
}

export async function resetPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase().slice(0, 254)

  // P2-06: validar email antes de llamar a Supabase
  if (!EMAIL_RE.test(email)) return

  // Todo el trabajo va en after(): la respuesta sale igual y en el mismo tiempo exista o no
  // el usuario, para que no se puedan enumerar cuentas.
  after(() => sendResetLink(email))
}

// No se exporta: en un archivo 'use server' cada export es un endpoint público.
async function sendResetLink(email: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'https://www.esimruta34.com'

  try {
    // service_role: el visitante no tiene sesión y RLS no le deja leer ni escribir en users
    const supabase = createAdminClient()

    // Generar token de recuperación
    const resetToken = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

    // Guardar el token solo si el usuario existe en nuestra tabla users
    const { data: user, error: dbError } = await supabase
      .from('users')
      .update({
        password_reset_token: resetToken,
        password_reset_expires: expiresAt.toISOString(),
      })
      .eq('email', email)
      .select('id')
      .maybeSingle()

    if (dbError) {
      console.error('[resetPassword] No se pudo guardar el token:', dbError.message)
      return
    }
    if (!user) return

    // Enviar email con Resend
    const { error: emailError } = await sendPasswordResetEmail({
      to: email,
      resetLink: `${baseUrl}/recuperar/nueva?token=${resetToken}`,
    })

    // Solo el tipo de error: el mensaje de Resend puede incluir direcciones de email
    if (emailError) {
      console.error('[resetPassword] No se pudo enviar el email:', emailError.name)
    }
  } catch (err) {
    console.error('[resetPassword] Excepción:', err instanceof Error ? err.name : 'desconocida')
  }
}

// Mismas reglas que RecuperarContrasenaClient.tsx. El máximo es el de Supabase Auth (72 bytes):
// se comprueba aquí para no gastar el token con una contraseña que iba a ser rechazada.
function passwordError(password: string): string | null {
  if (password.length < 8) return 'La contraseña debe tener mínimo 8 caracteres'
  if (!/[A-Z]/.test(password)) return 'La contraseña debe contener al menos una mayúscula'
  if (!/[0-9]/.test(password)) return 'La contraseña debe contener al menos un número'
  if (Buffer.byteLength(password) > 72) return 'La contraseña es demasiado larga'
  return null
}

const RESET_TOKEN_RE = /^[0-9a-f]{64}$/

export async function resetPasswordWithToken(token: string, newPassword: string) {
  // Es un endpoint público: los argumentos pueden no ser del tipo declarado
  if (typeof token !== 'string' || !RESET_TOKEN_RE.test(token)) {
    return { error: 'Link de recuperación inválido o expirado' }
  }
  if (typeof newPassword !== 'string') {
    return { error: 'Contraseña inválida' }
  }
  const invalidPassword = passwordError(newPassword)
  if (invalidPassword) return { error: invalidPassword }

  try {
    // service_role: sin sesión no se puede leer users ni llamar a auth.admin
    const supabase = createAdminClient()

    // Consumir el token en una sola operación: comprueba que existe y no ha caducado, y lo
    // borra. Así no se puede reutilizar, ni siquiera con dos peticiones a la vez.
    const { data: user, error: tokenError } = await supabase
      .from('users')
      .update({
        password_reset_token: null,
        password_reset_expires: null,
      })
      .eq('password_reset_token', token)
      .gt('password_reset_expires', new Date().toISOString())
      .select('id')
      .maybeSingle()

    if (tokenError) {
      console.error('[resetPasswordWithToken] Error al validar el token:', tokenError.message)
      return { error: 'Error al procesar la solicitud' }
    }
    if (!user) {
      return { error: 'Link de recuperación inválido o expirado' }
    }

    // Cambiar la contraseña del usuario en Supabase Auth
    const { error: updateAuthError } = await supabase.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    )

    if (updateAuthError) {
      console.error('[resetPasswordWithToken] Auth error:', updateAuthError.message)
      return { error: 'Error al cambiar la contraseña. Solicitá un nuevo link.' }
    }

    return { success: true }
  } catch (err) {
    console.error('[resetPasswordWithToken] Excepción:', err instanceof Error ? err.name : 'desconocida')
    return { error: 'Error al procesar la solicitud' }
  }
}
