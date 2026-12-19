import { getPlanById } from "@/lib/plans-server";
import { createAdminClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { WHATSAPP_URL } from "@/config/constants";
import ConfirmacionView from "./ConfirmacionView";

export const dynamic = "force-dynamic";

export default async function ConfirmacionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string; plan?: string; qty?: string; mid?: string }>;
}) {
  const { locale } = await params;
  const { ref, plan: planId, qty, mid } = await searchParams;
  const orderRef = ref ?? "—";
  const quantity = parseInt(qty ?? "1", 10) || 1;

  const [plan, order] = await Promise.all([
    planId ? getPlanById(planId) : Promise.resolve(undefined),
    ref
      ? createAdminClient()
          .from("b2c_orders")
          .select("activation_date")
          .eq("order_ref", ref)
          .maybeSingle()
          .then((r) => r.data)
      : Promise.resolve(null),
  ]);

  // Sin referencia de pedido no hay nada que confirmar: se evita mostrar un
  // falso "tu eSIM está confirmada". Una referencia que no figura en la base de
  // datos sigue renderizando la confirmación (contrato cubierto por
  // tests/qa/meta-pixel.spec.ts, MP-007/009/010).
  if (!ref) {
    const t = await getTranslations({ locale, namespace: "confirmationEmpty" });
    return (
      <main className="min-h-[100dvh] bg-[var(--color-cream)] px-4 py-24">
        <div className="mx-auto max-w-xl">
          <h1 className="text-3xl sm:text-4xl text-[var(--color-navy)] mb-4">{t("title")}</h1>
          <p className="text-base text-[var(--color-ink-2)] mb-8">{t("body")}</p>
          <div className="flex flex-wrap gap-4">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center rounded-md border border-[var(--color-navy)] px-5 py-3 text-sm font-bold text-[var(--color-navy)] hover:bg-[var(--color-navy)] hover:text-white transition-colors"
            >
              {t("home")}
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-2 py-3 text-sm font-bold text-[var(--color-navy)] underline underline-offset-4"
            >
              {t("contact")}
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <ConfirmacionView
      orderRef={orderRef}
      planId={planId ?? ""}
      quantity={quantity}
      planName={plan?.name ?? "Tu eSIM"}
      priceUsd={plan?.price_usd ?? 0}
      coverage={plan?.countries_count ?? null}
      dataGb={plan?.data_gb ?? null}
      validityDays={plan?.duration_days ?? null}
      activationDate={order?.activation_date ?? null}
      metaEventId={mid ?? null}
    />
  );
}
