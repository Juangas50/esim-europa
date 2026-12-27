"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import Logo from "@/components/ui/Logo";
import {
  HelpHero,
  Breadcrumb,
  TipCard,
  BottomHelpBanner,
} from "@/components/help";

export default function QRPage() {
  const t = useTranslations("help.qr");
  const tc = useTranslations("help.common");
  const breadcrumbItems = [
    { label: tc("center"), href: "/help" },
    { label: t("title") },
  ];

  return (
    <div className="bg-[var(--color-cream)] min-h-[100dvh]">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 border-b border-[var(--color-line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <Logo className="h-9" />
        </div>
      </header>

      {/* Hero */}
      <HelpHero
        title={t("title")}
        subtitle={t("heroSubtitle")}
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="QR installation"
      />

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <Breadcrumb items={breadcrumbItems} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="text-lg text-[var(--color-ink-2)] leading-relaxed max-w-2xl mb-8">
            {t("intro")}
          </p>
        </motion.div>

        {/* QR Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="p-8 bg-white border border-[var(--color-line)] rounded-3xl">
              <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-4">
                {t("whatTitle")}
              </h3>
              <p className="text-[var(--color-ink-2)] leading-relaxed">
                {t("whatBody")}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <div className="p-8 bg-white border border-[var(--color-line)] rounded-3xl">
              <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-4">
                {t("whereTitle")}
              </h3>
              <p className="text-[var(--color-ink-2)] leading-relaxed">
                {t("whereBody")}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Step by Step */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {t("scanTitle")}
          </h3>

          <div className="space-y-6">
            {[
              {
                number: 1,
                title: t("step1Title"),
                desc: t("step1Desc"),
              },
              {
                number: 2,
                title: t("step2Title"),
                desc: t("step2Desc"),
              },
              {
                number: 3,
                title: t("step3Title"),
                desc: t("step3Desc"),
              },
              {
                number: 4,
                title: t("step4Title"),
                desc: t("step4Desc"),
              },
              {
                number: 5,
                title: t("step5Title"),
                desc: t("step5Desc"),
              },
            ].map((step) => (
              <div
                key={step.number}
                className="flex gap-6 items-start pb-6 border-b border-[var(--color-line)] last:border-0"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--color-coral)] text-[var(--color-ink)] font-extrabold flex items-center justify-center flex-shrink-0">
                  {step.number}
                </div>
                <div>
                  <h4 className="font-bold text-[var(--color-navy)] mb-1">
                    {step.title}
                  </h4>
                  <p className="text-[var(--color-ink-2)]">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Common Issues */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {t("failTitle")}
          </h3>
          <div className="space-y-4">
            <TipCard
              variant="warning"
              title={t("noDetectTitle")}
              description={t("noDetectDesc")}
            />
            <TipCard
              variant="warning"
              title={t("interruptedTitle")}
              description={t("interruptedDesc")}
            />
            <TipCard
              variant="warning"
              title={t("invalidTitle")}
              description={t("invalidDesc")}
            />
            <TipCard
              variant="tip"
              title={t("manualTitle")}
              description={t("manualDesc")}
            />
          </div>
        </motion.div>

        {/* Security Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <div className="p-8 rounded-3xl bg-[var(--color-navy)] text-white">
            <h3 className="text-2xl font-extrabold mb-4">{t("securityTitle")}</h3>
            <ul className="space-y-2 text-sm">
              <li>{t("security1")}</li>
              <li>{t("security2")}</li>
              <li>{t("security3")}</li>
              <li>{t("security4")}</li>
            </ul>
          </div>
        </motion.div>

        <BottomHelpBanner />
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--color-line)] bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-center items-center gap-4 text-xs text-[var(--color-ink-2)]">
          <span>{tc("securePayment")}</span>
          <span>•</span>
          <span>{tc("dataProtected")}</span>
          <span>•</span>
          <span>{tc("supportHours")}</span>
          <span>•</span>
          <span>© RUTA34 Telecom 2026</span>
        </div>
      </footer>
    </div>
  );
}
