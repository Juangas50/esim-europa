"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Check } from "@phosphor-icons/react";
import DeviceCompatibilityFinder from "./DeviceCompatibilityFinder";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Compatibility() {
  const t = useTranslations("compatibility");

  return (
    <section id="compatibilidad" className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto">
        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* LEFT: Header + Finder */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="space-y-8"
          >
            {/* Eyebrow */}
            <p className="eyebrow">{t("eyebrow")}</p>

            {/* Title */}
            <h2>
              {t("title")}
            </h2>

            {/* Description */}
            <p className="text-base text-[var(--color-ink)] leading-relaxed max-w-md">
              {t("subtitle")}
            </p>

            {/* Finder */}
            <DeviceCompatibilityFinder />
          </motion.div>

          {/* RIGHT: método de verificación — utilidad, no decoración */}
          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT }}
            className="border-t-2 border-[var(--color-navy)] pt-6"
          >
            <p className="route-label text-[var(--color-ink-2)] mb-4">iPhone · Samsung · Pixel · Motorola</p>
            <ul className="space-y-4">
              {(["iphone", "samsung", "pixel", "motorola"] as const).map((k) => (
                <li key={k} className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4 text-[15px] font-medium text-[var(--color-navy)]">
                  <span>{t(`devices.${k}`)}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-success)]">
                    <Check size={16} weight="bold" /> {t("compatible")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-[var(--color-ink-2)] leading-relaxed">{t("warning")}</p>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
