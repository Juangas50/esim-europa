"use client";

import { motion } from "framer-motion";
import Glyph from "@/components/ui/Glyph"
import { Check, MapPin, Phone, Clock, Shield, Info } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function SobreRuta34() {
  const t = useTranslations("about");
  const locale = useLocale();

  const beneficios = [
    { icon: "💰", title: t("benefits.title1"), desc: t("benefits.desc1") },
    { icon: "📋", title: t("benefits.title2"), desc: t("benefits.desc2") },
    { icon: "📱", title: t("benefits.title3"), desc: t("benefits.desc3") },
    { icon: "🎫", title: t("benefits.title4"), desc: t("benefits.desc4") },
    { icon: "🔓", title: t("benefits.title5"), desc: t("benefits.desc5") },
    { icon: "💬", title: t("benefits.title6"), desc: t("benefits.desc6") },
    { icon: "🌎", title: t("benefits.title7"), desc: t("benefits.desc7") },
    { icon: "🔒", title: t("benefits.title8"), desc: t("benefits.desc8") },
    { icon: "📧", title: t("benefits.title9"), desc: t("benefits.desc9") },
    { icon: "ℹ️", title: t("benefits.title10"), desc: t("benefits.desc10") },
  ];

  const pasos = [
    {
      numero: "01",
      titulo: t("step1Title"),
      desc: t("step1Desc"),
      icono: Phone,
    },
    {
      numero: "02",
      titulo: t("step2Title"),
      desc: t("step2Desc"),
      icono: Info,
    },
    {
      numero: "03",
      titulo: t("step3Title"),
      desc: t("step3Desc"),
      icono: Clock,
    },
  ];

  return (
    <div className="bg-white">
      {/* HERO */}
      <section className="relative min-h-[calc(100dvh-4rem)] bg-[var(--color-navy)] flex items-center overflow-hidden">
        {/* Background gradient effect */}
        <div className="absolute inset-0 bg-[var(--color-navy)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center"
          >
            {/* Left: Content */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="space-y-8 py-20"
            >
              <div className="space-y-6">
                <h1 className="font-extrabold tracking-tight text-5xl sm:text-6xl lg:text-7xl leading-tight text-white">
                  {t("heroTitle")}
                  <br />
                  <span className="text-[var(--color-coral)]">{t("heroHighlight")}</span>
                </h1>

                <p className="text-xl text-white/85 leading-relaxed max-w-lg font-sans font-light">
                  {t("heroLead")}
                </p>

                <p className="text-base text-white/70 leading-relaxed max-w-lg font-sans">
                  {t("heroNote")}
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Link
                  href={`/${locale}#planes`}
                  className="inline-flex items-center justify-center px-8 py-4 bg-[var(--color-coral)] text-[var(--color-ink)] font-semibold rounded-lg hover:bg-[var(--color-coral-hover)] transition-all duration-300 transform hover:-translate-y-1"
                >
                  {t("viewPlans")}
                </Link>
                <a
                  href="#como-funciona-sobre"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/30 text-white font-semibold rounded-lg hover:border-[var(--color-coral)] hover:text-[var(--color-coral)] transition-all duration-300"
                >
                  {t("howItWorks")}
                </a>
              </div>
            </motion.div>

            {/* Right: Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT }}
              className="relative h-[500px] lg:h-[600px] hidden lg:block"
            >
              <div className="relative w-full h-full rounded-3xl overflow-hidden border border-white/10">
                <Image
                  src="/images/v2/metro-madrid.jpg"
                  alt={t("heroAlt")}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: PARA QUIÉN */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="space-y-16"
          >
            <motion.div variants={fadeInUp} className="space-y-6">
              <h2 className="font-extrabold tracking-tight text-4xl lg:text-5xl text-[var(--color-navy)] leading-tight">
                {t("audienceTitle")}
              </h2>

              <p className="text-lg text-[var(--color-ink)] leading-relaxed max-w-3xl">
                {t("audienceBody")}
              </p>

              <p className="text-base text-[var(--color-ink-2)] leading-relaxed max-w-3xl font-light">
                {t("audienceNote")}
              </p>
            </motion.div>

            {/* Imagen real para "Para quién" */}
            <motion.div
              variants={fadeInUp}
              className="relative w-full h-[300px] lg:h-[400px] rounded-2xl border border-[var(--color-border)] overflow-hidden"
            >
              <Image
                src="/images/v2/llegada-t4.jpg"
                alt={t("audienceAlt")}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 100%"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: QUÉ HACEMOS */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-[var(--color-cream)]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="space-y-12"
          >
            <motion.div variants={fadeInUp} className="space-y-4">
              <h2 className="font-extrabold tracking-tight text-4xl lg:text-5xl text-[var(--color-navy)]">
                {t("whatTitle")}
              </h2>

              <p className="text-lg text-[var(--color-ink)] leading-relaxed max-w-3xl">
                {t("whatLead")}
              </p>

              <p className="text-base text-[var(--color-ink-2)] leading-relaxed max-w-3xl">
                {t("whatEsim")}
              </p>

              <p className="text-base text-[var(--color-ink-2)] leading-relaxed max-w-3xl">
                {t("whatPhysical")}
              </p>
            </motion.div>

            {/* Cards: eSIM y SIM Física */}
            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Card eSIM - Disponible */}
              <motion.div
                variants={fadeInUp}
                className="p-8 lg:p-10 rounded-xl bg-white border border-[var(--color-coral)]/30 hover:border-[var(--color-coral)] transition-all duration-300 space-y-6 group cursor-pointer"
              >
                <div className="space-y-2">
                  <h3 className="font-extrabold tracking-tight text-3xl text-[var(--color-navy)]">eSIM</h3>
                  <p className="text-[var(--color-ink-2)] font-sans text-sm">{t("availableNow")}</p>
                </div>

                <p className="text-[var(--color-ink)] leading-relaxed">
                  {t("esimCard")}
                </p>

                <Link
                  href={`/${locale}#planes`}
                  className="inline-flex items-center gap-2 text-[var(--color-navy)] underline underline-offset-4 font-semibold hover:text-[var(--color-navy)] transition-colors group/link"
                >
                  {t("viewEsimPlans")}
                  <span className="group-hover/link:translate-x-1 transition-transform">→</span>
                </Link>
              </motion.div>

              {/* Card SIM Física - Próximamente */}
              <motion.div
                variants={fadeInUp}
                className="p-8 lg:p-10 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] opacity-75 space-y-6"
              >
                <div className="space-y-2">
                  <h3 className="font-extrabold tracking-tight text-3xl text-[var(--color-ink)]">{t("physicalSim")}</h3>
                  <p className="text-[var(--color-ink-2)] font-sans text-sm">{t("comingSoon")}</p>
                </div>

                <p className="text-[var(--color-ink)] leading-relaxed">
                  {t("physicalCard")}
                </p>

              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: CÓMO FUNCIONA */}
      <section id="como-funciona-sobre" className="scroll-mt-16 py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="space-y-16"
          >
            <motion.h2 variants={fadeInUp} className="font-extrabold tracking-tight text-4xl lg:text-5xl text-[var(--color-navy)]">
              {t("howTitle")}
            </motion.h2>

            {/* Steps Grid */}
            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              {pasos.map((paso, idx) => {
                const IconComponent = paso.icono;
                return (
                  <motion.div
                    key={idx}
                    variants={fadeInUp}
                    className="p-8 lg:p-10 rounded-xl bg-[var(--color-cream)] border border-[var(--color-border)] transition-all duration-300 space-y-6"
                  >
                    {/* Número */}
                    <h3 className="font-extrabold tracking-tight text-6xl text-[var(--color-coral)]">{paso.numero}</h3>

                    {/* Icono */}
                    <div className="w-12 h-12 rounded-lg bg-[var(--color-coral)]/10 flex items-center justify-center">
                      <IconComponent size={24} weight="light" className="text-[var(--color-navy)]" />
                    </div>

                    {/* Título */}
                    <h4 className="font-sans font-bold text-lg text-[var(--color-navy)]">{paso.titulo}</h4>

                    {/* Descripción */}
                    <p className="text-[var(--color-ink)] leading-relaxed">{paso.desc}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: SIN VUELTAS */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-[var(--color-cream)]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          >
            <motion.div variants={fadeInUp} className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-extrabold tracking-tight text-4xl lg:text-5xl text-[var(--color-navy)]">
                  {t("noFussTitle")}
                </h2>

                <p className="text-lg text-[var(--color-ink)] leading-relaxed max-w-3xl">
                  {t("noFussBody")}
                </p>
              </div>

              {/* Checklist */}
              <motion.div
                variants={staggerContainer}
                className="space-y-3"
              >
                {[
                  t("checkPrepaid"),
                  t("checkPrice"),
                  t("checkNoCommitment"),
                  t("checkNoRoaming"),
                  t("checkSupport"),
                  t("checkInfo"),
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    variants={fadeInUp}
                    className="flex items-start gap-3"
                  >
                    <Check size={20} weight="bold" className="text-[var(--color-coral)] mt-0.5 flex-shrink-0" />
                    <span className="text-[var(--color-ink)] font-sans">{item}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Imagen lado derecho */}
            <motion.div variants={fadeInUp} className="relative h-[300px] lg:h-[400px] rounded-2xl overflow-hidden hidden lg:block">
              <Image
                src="/images/v2/pareja-senior-aeropuerto.jpg"
                alt={t("noFussAlt")}
                fill
                className="object-cover"
                sizes="50vw"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: SI TU VIAJE DURA MÁS */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="space-y-12"
          >
            <motion.div variants={fadeInUp} className="space-y-4">
              <h2 className="font-extrabold tracking-tight text-4xl lg:text-5xl text-[var(--color-navy)]">
                {t("longerTitle")}
              </h2>

              <p className="text-lg text-[var(--color-ink)] leading-relaxed max-w-3xl">
                {t("longerBody")}
              </p>

              <div className="pt-4 space-y-2">
                <p className="text-[var(--color-ink)] font-sans font-medium">{t("noLockIn")}</p>
                <p className="text-[var(--color-ink)] font-sans font-medium">{t("noCommitment")}</p>
                <p className="text-[var(--color-ink)] font-sans font-medium">{t("youDecide")}</p>
              </div>
            </motion.div>

            {/* Grid: Card + Imagen */}
            <motion.div variants={fadeInUp} className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="p-8 lg:p-10 rounded-xl bg-[var(--color-cream)] border border-[var(--color-coral)]/30 space-y-6">
                <div className="space-y-1">
                  <h4 className="font-sans font-semibold text-lg text-[var(--color-navy)]">{t("rechargeTitle")}</h4>
                  <p className="text-[var(--color-ink-2)]">{t("rechargeSubtitle")}</p>
                </div>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-[var(--color-ink)]">
                    <span className="text-[var(--color-coral)] font-bold">+</span>
                    <span>{t("rechargeAnytime")}</span>
                  </li>
                  <li className="flex items-start gap-2 text-[var(--color-ink)]">
                    <span className="text-[var(--color-coral)] font-bold">+</span>
                    <span>{t("extendTrip")}</span>
                  </li>
                </ul>
              </div>

              <div className="relative h-[300px] lg:h-[400px] rounded-xl overflow-hidden">
                <Image
                  src="/images/v2/estacion-senior.jpg"
                  alt={t("longerAlt")}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: RED Y SERVICIO */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-[var(--color-navy)]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="space-y-8 max-w-3xl"
          >
            <motion.h2 variants={fadeInUp} className="font-extrabold tracking-tight text-4xl lg:text-5xl text-white">
              {t("networkTitle")}
            </motion.h2>

            <motion.div variants={fadeInUp} className="space-y-4">
              <p className="text-white/85 leading-relaxed">
                {t("networkBody")}
              </p>

              <p className="text-white/75 text-sm leading-relaxed">
                {t("networkNote")}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: POR QUÉ CONFIAR */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="space-y-16"
          >
            <motion.h2 variants={fadeInUp} className="font-extrabold tracking-tight text-4xl lg:text-5xl text-[var(--color-navy)]">
              {t("trustTitle")}
            </motion.h2>

            {/* Grid de Beneficios */}
            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {beneficios.map((item, idx) => (
                <motion.div
                  key={idx}
                  variants={fadeInUp}
                  className="p-6 rounded-lg bg-[var(--color-cream)] border border-[var(--color-coral)]/20 hover:border-[var(--color-coral)]/50 transition-all duration-300 space-y-3"
                >
                  <div className="text-[var(--color-coral)]"><Glyph e={item.icon} size={30} /></div>
                  <div>
                    <h4 className="font-sans font-semibold text-[var(--color-navy)] text-sm">{item.title}</h4>
                    <p className="text-xs text-[var(--color-ink-2)] mt-1">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BLOQUE: CTA FINAL */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-[var(--color-navy)]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          >
            <motion.div variants={fadeInUp} className="space-y-8">
              <h2 className="font-extrabold tracking-tight text-5xl lg:text-6xl text-white leading-tight">
                {t("ctaTitle")}
              </h2>

              <div className="space-y-4">
                <p className="text-xl text-white/85 leading-relaxed">
                  {t("ctaLead")}
                </p>

                <p className="text-lg text-white/75 leading-relaxed">
                  {t("ctaBody")}
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Link
                  href={`/${locale}#planes`}
                  className="inline-flex items-center justify-center px-8 py-4 bg-[var(--color-coral)] text-[var(--color-ink)] font-semibold rounded-lg hover:bg-[var(--color-coral-hover)] transition-all duration-300 transform hover:-translate-y-1"
                >
                  {t("viewPlans")}
                </Link>
                <Link
                  href={`/${locale}/help/faq`}
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/30 text-white font-semibold rounded-lg hover:border-[var(--color-coral)] hover:text-[var(--color-coral)] transition-all duration-300"
                >
                  {t("readFaq")}
                </Link>
              </div>
            </motion.div>

            {/* Imagen lado derecho (solo en desktop) */}
            <motion.div variants={fadeInUp} className="relative h-[300px] lg:h-[500px] hidden lg:block rounded-2xl overflow-hidden">
              <Image
                src="/images/v2/pareja-aeropuerto.jpg"
                alt={t("ctaAlt")}
                fill
                className="object-cover"
                sizes="50vw"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}