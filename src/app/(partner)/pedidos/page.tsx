export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PedidosPartnerClient from './PedidosPartnerClient'

export default async function MisPedidosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('agency_id')
    .eq('id', user.id)
    .single()

  const { data: agency } = await supabase.from('agencies').select('billing_model').eq('id', profile?.agency_id).maybeSingle()

  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*, tariffs(name)')
    .eq('agency_id', profile?.agency_id)
    .order('created_at', { ascending: false })

  // Si la consulta falla, avisar en vez de mostrar "Todavía no hiciste ningún pedido" (parecería que no hay pedidos).
  if (ordersError) {
    console.error('[pedidos] no se pudieron cargar los pedidos:', ordersError.message)
    return (
      <div role="alert" style={{ background: '#FEF3F2', border: '1px solid #FECDCA', color: '#7A271A', borderRadius: 12, padding: 16, fontSize: 14 }}>
        No pudimos cargar tus pedidos. Recarga la página; si sigue igual, vuelve a iniciar sesión.
      </div>
    )
  }

  return <PedidosPartnerClient orders={orders || []} prepaid={agency?.billing_model === 'prepaid'} />
}