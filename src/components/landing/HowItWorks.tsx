"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Image from "next/image";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function HowItWorks() {
  const t = useTranslations("howItWorks");

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === "#como-funciona") {
        const element = document.getElementById("como-funciona");
        if (element) {
          setTimeout(() => {
            element.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 100);
        }
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const steps = [
    { num: "01", key: "1" },
    { num: "02", key: "2" },
    { num: "03", key: "3" },
  ] as const;

  return (
    <section id="como-funciona" className="py-16 sm:py-20 px-4 sm:px-6 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mb-12"
        >
          <p className="eyebrow mb-3">{t("eyebrow")}</p>
          <h2 className="max-w-2xl">{t("title")}</h2>
        </motion.div>

        {/* Ruta → Llegada: cada paso es un nodo sobre la línea */}
        <ol className="grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map(({ num, key }, i) => (
            <motion.li
              key={key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: EASE_OUT }}
              className="relative border-l-2 border-[var(--color-navy)] pl-8 md:border-l-0 md:border-t-2 md:pl-0 md:pt-8 md:pr-10"
            >
              {/* Nodo */}
              <span
                aria-hidden
                className={`absolute -left-[9px] top-0 h-4 w-4 rounded-full md:-top-[9px] md:left-0 ${
                  i === 0
                    ? "bg-[var(--color-navy)]"
                    : i === 1
                      ? "bg-[var(--color-coral)] ring-4 ring-[var(--color-cream)]"
                      : "bg-[var(--color-cream)] border-[3px] border-[var(--color-navy)]"
                }`}
              />
              <p className="route-label mb-3 text-[var(--color-coral)]">{num}</p>
              <h3 className="mb-2 text-xl sm:text-2xl text-[var(--color-navy)]">
                {t(`steps.${key}.title`)}
              </h3>
              <p className="max-w-[26rem] leading-relaxed text-[var(--color-ink-2)]">
                {t(`steps.${key}.desc`)}
              </p>
            </motion.li>
          ))}
        </ol>

        {/* Llegada: momento fotográfico */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="relative mt-16 overflow-hidden rounded-lg bg-[var(--color-surface-2)] h-[300px] sm:h-[380px]"
        >
          <Image
            src="/images/v2/pareja-aeropuerto.jpg"
            alt="Viajero con internet listo al llegar al aeropuerto"
            fill
            className="object-cover object-[30%_center]"
            sizes="(max-width: 1200px) 100vw, 1200px"
            loading="lazy"
          />          <div className="absolute inset-0 flex items-end p-4 sm:p-6">
            <div className="bg-[var(--color-navy)] rounded-md px-5 py-4">
              <p className="route-label mb-2 text-white/70">Paso 03</p>
              <p className="max-w-[20rem] text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-white">
                Aterrizás y ya tenés internet
              </p>
            </div>
          </div>
        </motion.div>

        {/* CTA final */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT }}
          className="mt-10 flex justify-start"
        >
          <a
            href="#planes"
            className="inline-flex items-center gap-3 rounded-md bg-[var(--color-coral)] px-8 py-4 text-sm font-bold uppercase tracking-[0.06em] text-[var(--color-navy)] transition-colors hover:bg-[var(--color-coral-hover)] motion-safe:active:scale-[0.98]"
          >
            {t("cta")} →
          </a>
        </motion.div>

      </div>
    </section>
  );
}
