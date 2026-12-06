"use client";

import { motion } from "framer-motion";
import Icon, { type BrandIconName } from "@/components/ui/Icon";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const BADGES: ReadonlyArray<{ icon: BrandIconName; title: string; desc: string }> = [
  {
    icon: "esim",
    title: "eSIM 100% original",
    desc: "Fabricante verificado",
  },
  {
    icon: "duracion",
    title: "Garantía 30 días",
    desc: "Satisfacción o dinero devuelto",
  },
  {
    icon: "soporte",
    title: "Soporte 24/7",
    desc: "WhatsApp en tu idioma",
  },
];

export default function TrustBadges() {
  return (
    <section className="py-12 md:py-16 px-4 sm:px-6 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BADGES.map(({ icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: EASE_OUT }}
              className="flex items-start gap-4 border-t-2 border-[var(--color-navy)] pt-5"
            >
              <Icon name={icon} size="lg" />
              <div className="flex-1">
                <h3 className="text-base text-[var(--color-navy)] mb-1">
                  {title}
                </h3>
                <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                  {desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
