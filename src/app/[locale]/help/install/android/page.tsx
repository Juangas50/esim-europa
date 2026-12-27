"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import Logo from "@/components/ui/Logo";
import {
  HelpHero,
  HelpStep,
  Breadcrumb,
  TipCard,
  BottomHelpBanner,
} from "@/components/help";

export default function AndroidInstallPage() {
  const t = useTranslations("help.android");
  const tc = useTranslations("help.common");
  const breadcrumbItems = [
    { label: tc("center"), href: "/help" },
    { label: tc("install"), href: "/help/install/android" },
    { label: "Android" },
  ];

  return (
    <div className="bg-[var(--color-cream)] min-h-[100dvh]">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 border-b border-[var(--color-line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Logo className="h-9" />
        </div>
      </header>

      {/* Hero */}
      <HelpHero
        title={t("heroTitle")}
        subtitle={t("heroSubtitle")}
        imageSrc="/images/help-android-hero.png"
        imageAlt="Android device showing eSIM installation screen"
      />

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbItems} />

        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="text-lg text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
            {t("intro")}
          </p>
          <div className="mt-8 p-6 rounded-2xl bg-[var(--color-coral)]/5 border border-[var(--color-coral)]/20">
            <p className="text-sm text-[var(--color-navy)] font-semibold">
              {t("requirements")}
            </p>
          </div>
        </motion.div>

        {/* Phones List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-2xl font-bold text-[var(--color-navy)] mb-6">
            {t("phonesTitle")}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              "Samsung Galaxy S20+",
              "Samsung Galaxy Z Fold",
              "Google Pixel 3+",
              "Xiaomi Mi Mix",
              "OnePlus 8 Pro",
              "Motorola Edge",
            ].map((phone, index) => (
              <div
                key={index}
                className="p-4 bg-white border border-[var(--color-line)] rounded-2xl text-center text-sm font-semibold text-[var(--color-navy)]"
              >
                {phone}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Steps */}
        <div className="space-y-16 mb-20">
          <HelpStep
            number={1}
            title={t("step1Title")}
            description={t("step1Desc")}
            imageSrc="/images/help-android-step-1.png"
            imageAlt={t("step1Alt")}
          />

          <HelpStep
            number={2}
            title={t("step2Title")}
            description={t("step2Desc")}
            imageSrc="/images/help-android-step-2.png"
            imageAlt={t("step2Alt")}
          />

          <HelpStep
            number={3}
            title={t("step3Title")}
            description={t("step3Desc")}
            imageSrc="/images/help-android-step-3.png"
            imageAlt={t("step3Alt")}
            tip={t("step3Tip")}
            warning={t("step3Warning")}
          />

          <HelpStep
            number={4}
            title={t("step4Title")}
            description={t("step4Desc")}
            imageSrc="/images/help-android-step-4.png"
            imageAlt={t("step4Alt")}
          />

          <HelpStep
            number={5}
            title={t("step5Title")}
            description={t("step5Desc")}
            imageSrc="/images/help-android-step-5.png"
            imageAlt={t("step5Alt")}
            tip={t("step5Tip")}
          />
        </div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {t("deviceTipsTitle")}
          </h3>
          <div className="space-y-4">
            <div className="p-6 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="font-bold text-[var(--color-navy)] mb-2">
                Samsung Galaxy
              </h4>
              <p className="text-[var(--color-ink-2)] text-sm">
                {t("samsungTip")}
              </p>
            </div>

            <div className="p-6 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="font-bold text-[var(--color-navy)] mb-2">
                Google Pixel
              </h4>
              <p className="text-[var(--color-ink-2)] text-sm">
                {t("pixelTip")}
              </p>
            </div>

            <div className="p-6 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="font-bold text-[var(--color-navy)] mb-2">
                Xiaomi
              </h4>
              <p className="text-[var(--color-ink-2)] text-sm">
                {t("xiaomiTip")}
              </p>
            </div>
          </div>
        </motion.div>

        {/* General Tips */}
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
              description={t("tipCarrierApp")}
            />
            <TipCard
              variant="tip"
              title={tc("tip")}
              description={t("tipInternet")}
            />
            <TipCard
              variant="warning"
              title={tc("important")}
              description={t("tipUpdate")}
            />
          </div>
        </motion.div>

        {/* Bottom Banner */}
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
