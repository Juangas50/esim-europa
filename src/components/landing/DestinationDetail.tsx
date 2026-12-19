import { getTranslations } from "next-intl/server";
import { getPlans } from "@/lib/plans-server";
import { formatUSD } from "@/lib/utils";
import DestinationHero from "@/components/landing/DestinationHero";

interface Props {
  locale: string;
  code: "ES" | "IT";
  copyKey: "spain" | "italy";
}

/**
 * Ficha de destino. Precio, GB y validez salen de los planes reales (mismo
 * origen que la Home); no se publican cifras de cobertura ni operadores.
 */
export default async function DestinationDetail({ locale, code, copyKey }: Props) {
  const t = await getTranslations({ locale, namespace: "destinos" });
  const plans = (await getPlans({ webOnly: true })).filter((p) => p.type === "local");
  const minPrice = plans.length ? Math.min(...plans.map((p) => p.price_usd)) : undefined;
  const validity = plans[0]?.duration_days;
  const country = new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;

  return (
    <>
      <DestinationHero
        country={country}
        code={code}
        headline={t(`${copyKey}.headline`)}
        subheadline={t(`${copyKey}.sub`)}
        priceUSD={minPrice !== undefined ? formatUSD(minPrice) : undefined}
        validityDays={validity}
      />
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <h2 className="text-3xl text-[var(--color-navy)] mb-4">{t(`${copyKey}.sectionTitle`)}</h2>
            <p className="text-lg text-[var(--color-ink-2)] leading-relaxed">
              {t(`${copyKey}.sectionBody`)}
            </p>
          </div>

          <div>
            <h3 className="text-xl text-[var(--color-navy)] mb-4">{t("plansTitle")}</h3>
            {plans.length ? (
              <ul className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
                {plans.map((plan) => (
                  <li key={plan.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                    <div>
                      <p className="font-bold text-[var(--color-navy)]">{plan.name}</p>
                      <p className="text-sm text-[var(--color-ink-2)]">
                        {t("planLine", { spain: plan.data_gb, eu: plan.eu_data_gb ?? plan.data_gb })}
                      </p>
                    </div>
                    <p className="font-bold text-[var(--color-navy)]">{formatUSD(plan.price_usd)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[var(--color-ink-2)]">{t("plansEmpty")}</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
