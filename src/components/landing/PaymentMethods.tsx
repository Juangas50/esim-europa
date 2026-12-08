"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "@phosphor-icons/react";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const PAYMENT_METHODS = [
  { name: "Visa" },
  { name: "Mastercard" },
  { name: "American Express" },
] as const;

export default function PaymentMethods() {
  const t = useTranslations("trust");
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="overflow-x-clip py-8 md:py-10 px-4 sm:px-6 bg-[var(--color-cream)] border-t border-[var(--color-border)]"
    >
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col sm:flex-row items-center justify-between gap-8">

          {/* Left — Seguridad */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
            className="flex items-center gap-3"
          >
            <ShieldCheck size={32} weight="bold" className="text-[var(--color-navy)] shrink-0" />
            <div>
              <p className="route-label !text-[var(--color-ink-2)]">
                {t("securePayment")}
              </p>
              <p className="text-sm text-[var(--color-ink)] font-medium">
                {t("dataProtected")}
              </p>
            </div>
          </motion.div>

          {/* Right — Payment Methods */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT }}
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 min-w-0 max-w-full"
          >
            <p className="route-label !text-[var(--color-ink-2)]">
              {t("paymentMethods")}
            </p>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              {PAYMENT_METHODS.map(({ name }) => (
                <div
                  key={name}
                  className="flex-shrink-0"
                  title={name}
                >
                  <div className="px-3 py-1.5 rounded-md bg-white border border-[var(--color-border)] flex items-center justify-center">
                    <span className="text-xs font-bold text-[var(--color-navy)]">
                      {name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>

      </div>
    </motion.section>
  );
}
