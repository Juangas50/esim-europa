"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Check } from "@phosphor-icons/react";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Definition() {
  const t = useTranslations("definition");

  return (
    <section className="py-16 px-4 sm:px-6 bg-white border-y border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="max-w-3xl"
        >
          <h2 className="mb-5">
            {t("title")}
          </h2>

          {/* Definition block — 40-60 words, AI-extractable */}
          <p className="text-lg text-[var(--color-ink)] leading-relaxed">
            {t("answer")}
          </p>

          {/* Visual callout */}
          <div className="mt-8 flex items-center gap-x-6 gap-y-2 text-sm font-medium text-[var(--color-navy)] flex-wrap">
            <span className="flex items-center gap-1.5"><Check size={16} weight="bold" className="text-[var(--color-coral)] flex-shrink-0" />{t("no_physical_card")}</span>
            <span className="flex items-center gap-1.5"><Check size={16} weight="bold" className="text-[var(--color-coral)] flex-shrink-0" />{t("instant_activation")}</span>
            <span className="flex items-center gap-1.5"><Check size={16} weight="bold" className="text-[var(--color-coral)] flex-shrink-0" />{t("qr_scan")}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
