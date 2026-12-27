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

export default function ActivationPage() {
  const t = useTranslations("help.activation");
  const tc = useTranslations("help.common");
  const breadcrumbItems = [
    { label: tc("center"), href: "/help" },
    { label: t("breadcrumb") },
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
        title={t("heroTitle")}
        subtitle={t("heroSubtitle")}
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="Activation guide"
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
          <p className="text-lg text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
            {t("intro")}
          </p>
        </motion.div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {t("timelineTitle")}
          </h3>

          <div className="space-y-6">
            {[
              {
                when: t("when1"),
                what: t("what1"),
                details: t("details1"),
              },
              {
                when: t("when2"),
                what: t("what2"),
                details: t("details2"),
              },
              {
                when: t("when3"),
                what: t("what3"),
                details: t("details3"),
              },
              {
                when: t("when4"),
                what: t("what4"),
                details: t("details4"),
              },
              {
                when: t("when5"),
                what: t("what5"),
                details: t("details5"),
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex gap-6 p-6 bg-white border border-[var(--color-line)] rounded-3xl"
              >
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-coral)] text-[var(--color-ink)] font-extrabold flex items-center justify-center text-xl">
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-[var(--color-navy)] font-bold text-sm mb-1">
                    {item.when}
                  </p>
                  <h4 className="text-lg font-bold text-[var(--color-navy)] mb-2">
                    {item.what}
                  </h4>
                  <p className="text-[var(--color-ink-2)]">{item.details}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Settings Guide */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {t("settingsTitle")}
          </h3>

          <div className="space-y-6">
            <div className="p-8 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="text-xl font-bold text-[var(--color-navy)] mb-4">
                {t("mobileDataTitle")}
              </h4>
              <p className="text-[var(--color-ink-2)] mb-4">
                {t("mobileDataBody")}
              </p>
              <ul className="space-y-2 text-[var(--color-ink-2)] ml-4">
                <li>{t("mobileDataIphone")}</li>
                <li>{t("mobileDataAndroid")}</li>
              </ul>
            </div>

            <div className="p-8 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="text-xl font-bold text-[var(--color-navy)] mb-4">
                {t("roamingTitle")}
              </h4>
              <p className="text-[var(--color-ink-2)] mb-4">
                {t("roamingBody")}
              </p>
            </div>

            <div className="p-8 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="text-xl font-bold text-[var(--color-navy)] mb-4">
                {t("airplaneTitle")}
              </h4>
              <p className="text-[var(--color-ink-2)] mb-4">
                {t("airplaneBody")}
              </p>
            </div>

            <div className="p-8 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="text-xl font-bold text-[var(--color-navy)] mb-4">
                {t("primaryTitle")}
              </h4>
              <p className="text-[var(--color-ink-2)] mb-4">
                {t("primaryBody")}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {t("tipsTitle")}
          </h3>
          <div className="space-y-4">
            <TipCard
              variant="tip"
              title={tc("tip")}
              description={t("tipWifi")}
            />
            <TipCard
              variant="tip"
              title={tc("tip")}
              description={t("tipNumber")}
            />
            <TipCard
              variant="warning"
              title={tc("important")}
              description={t("tipKeepOn")}
            />
            <TipCard
              variant="tip"
              title={tc("tip")}
              description={t("tipRestart")}
            />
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
