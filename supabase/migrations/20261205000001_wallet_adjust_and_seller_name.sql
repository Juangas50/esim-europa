-- ============================================================
-- RUTA34 — Ajuste manual de saldo (quitar/añadir) + nombre del vendedor en cada pedido
--
-- 1) admin_adjust_wallet(): corrige el saldo de una agencia prepago con un movimiento de tipo
--    'adjustment' en el libro (solo inserción), motivo obligatorio y auditoría. Nunca deja el saldo
--    en negativo (lo garantiza _wallet_apply). La agencia ve el movimiento como "Ajuste"; el motivo
--    queda solo en admin_audit_log (solo admin).
--
-- 2) orders.seller_name: copia del nombre del vendedor en el momento de la venta. Permite que la
--    agencia vea QUIÉN vendió sin dar acceso a la tabla users (que contiene tokens de
--    recuperación de contraseña de sus compañeros).
--
-- Aditiva y compatible con la app anterior: una columna nullable y una función nueva.
-- ============================================================

-- ── 1. Nombre del vendedor en cada pedido ─────────────────────────────────────
alter table public.orders add column if not exists seller_name text;

update public.orders o
   set seller_name = u.full_name
  from public.users u
 where u.id = o.seller_id and o.seller_name is null;

-- create_agency_order: igual que antes, y además guarda seller_name
create or replace function public.create_agency_order(
  p_agency_id uuid, p_tariff_id uuid,
  p_customer_name text, p_customer_lastname text, p_customer_passport text,
  p_customer_nationality text, p_customer_dob date, p_customer_email text,
  p_activation_date date
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid      uuid := auth.uid();
  v_role     text;
  v_u_agency uuid;
  v_u_active boolean;
  v_seller   text;
  v_agency   public.agencies%rowtype;
  v_tariff   public.tariffs%rowtype;
  v_pricing  public.agency_pricing%rowtype;
  v_order_id uuid;
  v_ref      text;
  v_status   public.order_status;
  v_bal numeric; v_alert boolean; v_thr numeric;
  v_vcost    numeric;
  i          int;
begin
  perform pg_catalog.set_config('lock_timeout', '5s', true);
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;

  select u.role::text, u.agency_id, coalesce(u.active, true), u.full_name
    into v_role, v_u_agency, v_u_active, v_seller from public.users u where u.id = v_uid;
  if not found or not v_u_active then raise exception 'FORBIDDEN'; end if;
  if v_role <> 'admin' and v_u_agency is distinct from p_agency_id then raise exception 'FORBIDDEN'; end if;

  select * into v_agency from public.agencies where id = p_agency_id;
  if not found or not coalesce(v_agency.active, true) then raise exception 'AGENCY_INACTIVE'; end if;

  select * into v_tariff from public.tariffs where id = p_tariff_id and coalesce(active, true);
  if not found then raise exception 'TARIFF_UNAVAILABLE'; end if;

  select * into v_pricing from public.agency_pricing
   where agency_id = p_agency_id and tariff_id = p_tariff_id;
  if not found or v_pricing.pvp <= 0 then raise exception 'TARIFF_UNAVAILABLE'; end if;

  if btrim(coalesce(p_customer_name, '')) = '' or btrim(coalesce(p_customer_lastname, '')) = ''
     or btrim(coalesce(p_customer_email, '')) = '' then
    raise exception 'INVALID_CUSTOMER';
  end if;

  v_status := case when p_activation_date is not null then 'scheduled' else 'pending_review' end;

  for i in 1..5 loop
    v_ref := 'R34-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    begin
      insert into public.orders (
        order_ref, agency_id, seller_id, seller_name, tariff_id, type,
        customer_name, customer_lastname, customer_passport, customer_nationality,
        customer_dob, customer_email, activation_date, status, pvp_at_time, cost_at_time
      ) values (
        v_ref, p_agency_id, v_uid, v_seller, p_tariff_id, v_tariff.type,
        btrim(p_customer_name), btrim(p_customer_lastname), btrim(coalesce(p_customer_passport, '')),
        btrim(coalesce(nullif(p_customer_nationality, ''), 'Argentina')),
        p_customer_dob, lower(btrim(p_customer_email)), p_activation_date, v_status,
        v_pricing.pvp, v_pricing.cost_price
      ) returning id into v_order_id;
      exit;
    exception when unique_violation then
      if i = 5 then raise; end if;
    end;
  end loop;

  select vodafone_cost_usd into v_vcost from public.tariff_costs where tariff_id = p_tariff_id;
  if found then
    insert into public.order_internal_costs (order_id, vodafone_cost_usd) values (v_order_id, v_vcost);
  end if;

  if v_agency.billing_model = 'prepaid' then
    if v_pricing.cost_price <= 0 then raise exception 'PRICE_NOT_CONFIGURED'; end if;
    select w.balance_after, w.low_balance_alert, w.low_balance_threshold
      into v_bal, v_alert, v_thr from public._wallet_apply(
      p_agency_id, 'sale', -v_pricing.cost_price, v_order_id, null, v_uid) w;
  end if;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_ref', v_ref,
    'billing_model', v_agency.billing_model,
    'balance_after', v_bal,
    'low_balance_alert', coalesce(v_alert, false),
    'low_balance_threshold', v_thr
  );
end $$;

-- ── 2. Ajuste manual de saldo ─────────────────────────────────────────────────
create function public.admin_adjust_wallet(
  p_agency_id uuid, p_amount numeric, p_reason text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := public._require_admin();
  v_agency public.agencies%rowtype;
  v_amount numeric(12,2) := round(coalesce(p_amount, 0), 2);
  v_bal numeric; v_alert boolean; v_thr numeric;
begin
  if v_amount = 0 or abs(v_amount) > 1000000 then raise exception 'INVALID_AMOUNT'; end if;
  if char_length(btrim(coalesce(p_reason, ''))) < 10 then raise exception 'REASON_REQUIRED'; end if;

  select * into v_agency from public.agencies where id = p_agency_id;
  if not found then raise exception 'AGENCY_NOT_FOUND'; end if;
  if v_agency.billing_model <> 'prepaid' then raise exception 'NOT_PREPAID'; end if;

  -- _wallet_apply bloquea la fila del wallet y rechaza (INSUFFICIENT_BALANCE) dejar el saldo < 0
  select w.balance_after, w.low_balance_alert, w.low_balance_threshold
    into v_bal, v_alert, v_thr
    from public._wallet_apply(p_agency_id, 'adjustment', v_amount, null, null, v_uid) w;

  insert into public.admin_audit_log (entity, entity_id, action, reason, details, actor_id)
  values ('agency', p_agency_id, 'adjust_wallet', btrim(p_reason),
          jsonb_build_object('amount', v_amount, 'balance_after', v_bal), v_uid);

  return jsonb_build_object(
    'agency_id', p_agency_id, 'amount', v_amount, 'balance_after', v_bal,
    'low_balance_alert', coalesce(v_alert, false), 'low_balance_threshold', v_thr
  );
end $$;

revoke all on function public.admin_adjust_wallet(uuid, numeric, text) from public, anon, service_role;
grant execute on function public.admin_adjust_wallet(uuid, numeric, text) to authenticated;
