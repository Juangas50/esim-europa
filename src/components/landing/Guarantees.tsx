"use client";

import { motion } from "framer-motion";
import Icon, { type BrandIconName } from "@/components/ui/Icon";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const GUARANTEES: ReadonlyArray<{ icon: BrandIconName; title: string; desc: string }> = [
  {
    icon: "compatibilidad",
    title: "Activación garantizada",
    desc: "Tu eSIM se activa correctamente o reembolso",
  },
  {
    icon: "duracion",
    title: "30 días de garantía",
    desc: "Pruébalo sin riesgo. Si no funciona, devolvemos tu dinero",
  },
  {
    icon: "pago",
    title: "Sin cargos ocultos",
    desc: "Lo que ves en el precio es lo que pagas. Fin de la historia",
  },
];

export default function Guarantees() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="py-14 md:py-20 px-4 sm:px-6 bg-white border-y border-[var(--color-border)]"
    >
      <div className="max-w-7xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mb-10 max-w-2xl"
        >
          <h2 className="mb-3">
            Compra con confianza
          </h2>
          <p className="text-lg text-[var(--color-ink-2)]">
            Garantías que protegen tu inversión
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {GUARANTEES.map(({ icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: EASE_OUT }}
              className="border-t-2 border-[var(--color-navy)] pt-5"
            >
              <Icon name={icon} size="lg" className="mb-4" />
              <h3 className="text-base text-[var(--color-navy)] mb-2">
                {title}
              </h3>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                {desc}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </motion.section>
  );
}
