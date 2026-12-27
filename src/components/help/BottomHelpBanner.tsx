"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { CTAWhatsApp } from "./CTAWhatsApp";

export function BottomHelpBanner() {
  const t = useTranslations("help.banner");
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="my-16 sm:my-20 p-8 sm:p-12 rounded-3xl bg-[var(--color-navy)] text-white text-center"
    >
      <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">
        {t("title")}
      </h3>
      <p className="text-white/80 mb-8 max-w-2xl mx-auto">
        {t("body")}
      </p>
      <CTAWhatsApp />
    </motion.div>
  );
}
