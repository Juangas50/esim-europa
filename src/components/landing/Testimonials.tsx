"use client";

import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import FlagIcon from "@/components/ui/FlagIcon";
import type { Plan, PlanSize } from "@/types";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const TESTIMONIALS_ES = [
  {
    name: "Lucía F.",
    country: "Argentina",
    destination: "Madrid",
    flag: "AR",
    text: "Me salvó el viaje. Llegué a Madrid y ya tenía internet, sin hacer nada en el aeropuerto. El QR con todas las instrucciones me llegó directo al email. Increíble.",
    planSize: "M",
    rating: 5,
    image: "/images/v2/hotel-madrid.jpg",
    journey: "Viaje a España",
  },
  {
    name: "Carlos M.",
    country: "México",
    destination: "Europa",
    flag: "MX",
    text: "Lo usé en un viaje de 3 semanas por España, Francia e Italia. Funcionó perfecto en todos lados. Muy fácil de instalar, escaneás el QR y listo.",
    planSize: "L",
    rating: 5,
    image: "/images/v2/pareja-u2.jpg",
    journey: "3 semanas por Europa",
  },
  {
    name: "Ana Beatriz S.",
    country: "Brasil",
    destination: "Lisboa",
    flag: "BR",
    text: "Facilísimo. Instalé el QR antes de embarcar y cuando llegué a Lisboa ya estaba conectada. Sin colas, sin estrés. Lo recomiendo a todos los que viajan a Europa.",
    planSize: "M",
    rating: 5,
    image: "/images/v2/familia-estacion.jpg",
    journey: "Viaje a Portugal",
  },
];

const TESTIMONIALS_PT = [
  {
    name: "Lucía F.",
    country: "Argentina",
    destination: "Madrid",
    flag: "AR",
    text: "Me salvou a viagem. Cheguei a Madrid e já tinha internet, sem fazer nada no aeroporto. O QR com todas as instruções chegou direto no meu email. Incrível.",
    planSize: "M",
    rating: 5,
    image: "/images/v2/hotel-madrid.jpg",
    journey: "Viagem para Espanha",
  },
  {
    name: "Carlos M.",
    country: "México",
    destination: "Europa",
    flag: "MX",
    text: "Usei numa viagem de 3 semanas pela Espanha, França e Itália. Funcionou perfeitamente em todos os lugares. Muito fácil de instalar.",
    planSize: "L",
    rating: 5,
    image: "/images/v2/pareja-u2.jpg",
    journey: "3 semanas pela Europa",
  },
  {
    name: "Ana Beatriz S.",
    country: "Brasil",
    destination: "Lisboa",
    flag: "BR",
    text: "Muito fácil! Instalei o QR antes de embarcar e quando cheguei em Lisboa já estava conectada. Sem fila, sem estresse. Super recomendo.",
    planSize: "M",
    rating: 5,
    image: "/images/v2/familia-estacion.jpg",
    journey: "Viagem para Portugal",
  },
];

export default function Testimonials({ plans }: { plans: Plan[] }) {
  const t = useTranslations("testimonials");
  const locale = useLocale();
  const TESTIMONIALS = locale === "pt" ? TESTIMONIALS_PT : TESTIMONIALS_ES;
  const findPlan = (size: PlanSize) =>
    plans.find((p) => p.type === "local" && p.size === size);

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mb-12 max-w-2xl"
        >
          <h2 className="mb-4">
            {t("title")}
          </h2>
          <p className="text-lg text-[var(--color-ink-2)]">
            {t("subtitle")}
          </p>
        </motion.div>

        {/* Historias reales de viaje: foto + cita editorial (PT Serif) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
          {TESTIMONIALS.map((item, i) => {
            const plan = findPlan(item.planSize as PlanSize);
            return (
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: EASE_OUT }}
              className="flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
                <Image
                  src={item.image}
                  alt={`${item.name} viajando a ${item.destination}`}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>

              <figcaption className="route-label mt-4 text-[var(--color-coral)]">
                {item.destination} · {item.journey}
              </figcaption>

              <blockquote className="mt-3 flex-1">
                <p className="editorial text-xl leading-snug text-[var(--color-navy)]">
                  &ldquo;{item.text}&rdquo;
                </p>
              </blockquote>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                <div className="flex items-center gap-3">
                  <FlagIcon code={item.flag} size="lg" />
                  <div>
                    <p className="text-sm font-bold text-[var(--color-navy)]">{item.name}</p>
                    <p className="text-xs text-[var(--color-ink-2)]">De {item.country}</p>
                  </div>
                </div>
                {plan && (
                  <span className="route-label text-[var(--color-ink-2)] text-right">
                    {plan.name} · {plan.data_gb} GB
                  </span>
                )}
              </div>
            </motion.figure>
            );
          })}
        </div>

        {/* Resumen */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.3, ease: EASE_OUT }}
          className="mt-14 rounded-lg bg-[var(--color-navy)] px-6 py-8 sm:px-10"
        >
          <p className="max-w-3xl text-lg sm:text-xl font-semibold text-white">
            {t("aggregate")}
          </p>
        </motion.div>

      </div>
    </section>
  );
}
