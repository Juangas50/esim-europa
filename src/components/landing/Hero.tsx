"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { formatUSD } from "@/lib/utils";
import { analytics } from "@/lib/analytics";
import { OnlineMarker, RouteLine } from "@/components/ui/Markers";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE_OUT, delay },
  }),
};

/**
 * Hero V2 — promesa + Ruta/Llegada. Tipografía grande, composición abierta,
 * coral solo en la acción principal. La fotografía es el momento de llegada.
 */
export default function Hero({ minPrice }: { minPrice?: number }) {
  const t = useTranslations("hero");

  return (
    <section className="relative w-full bg-[var(--color-cream)] pt-24 pb-12 sm:pt-28 lg:pb-20 px-4 sm:px-6">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Texto */}
        <div className="lg:col-span-6">
          <motion.p
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="eyebrow mb-5"
          >
            {t("eyebrow")}
          </motion.p>

          <motion.h1
            custom={0.08}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.03em]"
          >
            {t("headline")}
          </motion.h1>

          <motion.p
            custom={0.16}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-6 max-w-[34rem] text-base sm:text-lg leading-relaxed text-[var(--color-ink-2)]"
          >
            {t("sub")}
          </motion.p>

          <motion.div
            custom={0.24}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <a
              href="#planes"
              onClick={() => analytics.viewPlansClicked()}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--color-coral)] px-7 py-4 text-sm font-bold uppercase tracking-[0.06em] text-[var(--color-navy)] transition-colors hover:bg-[var(--color-coral-hover)] motion-safe:active:scale-[0.98]"
            >
              {t("cta")} <ArrowRight size={16} weight="bold" />
            </a>
            <a
              href="#como-funciona"
              className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--color-navy)] underline decoration-[var(--color-line)] decoration-2 underline-offset-[6px] transition-colors hover:decoration-[var(--color-coral)]"
            >
              {t("ctaSecondary")}
            </a>
          </motion.div>

          {minPrice != null && (
            <motion.p
              custom={0.3}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="mt-5 text-sm font-medium text-[var(--color-ink-2)]"
            >
              {t("priceAnchor", { price: formatUSD(minPrice) })}
            </motion.p>
          )}

          {/* Ruta → Llegada */}
          <motion.div
            custom={0.36}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-10 max-w-[30rem]"
          >
            <RouteLine from="EZE" to="MAD" />
          </motion.div>

          {/* Datos de producto */}
          <motion.dl
            custom={0.42}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-8 grid max-w-[30rem] grid-cols-3 gap-6 border-t border-[var(--color-navy)] pt-5"
          >
            <div>
              <dt className="sr-only">{t("activation")}</dt>
              <dd className="display-number text-2xl">2 min</dd>
              <p className="route-label mt-1.5 text-[var(--color-ink-2)]">{t("activation")}</p>
            </div>
            <div>
              <dt className="sr-only">{t("countries")}</dt>
              <dd className="display-number text-2xl">30+</dd>
              <p className="route-label mt-1.5 text-[var(--color-ink-2)]">{t("countries")}</p>
            </div>
            <div>
              <dt className="sr-only">{t("support")}</dt>
              <dd className="display-number text-2xl">24/7</dd>
              <p className="route-label mt-1.5 text-[var(--color-ink-2)]">{t("support")}</p>
            </div>
          </motion.dl>
        </div>

        {/* Llegada: fotografía + estado */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 }}
          className="relative lg:col-span-6"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src="/images/v2/llegada-t4.jpg"
              alt={t("heroAlt")}
              fill
              className="object-cover object-[50%_30%]"
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
            />
          </div>
          <OnlineMarker className="absolute bottom-4 left-4 shadow-md" />
        </motion.div>
      </div>
    </section>
  );
}
