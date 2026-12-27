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

export default function IPhoneInstallPage() {
  const t = useTranslations("help.iphone");
  const tc = useTranslations("help.common");
  const breadcrumbItems = [
    { label: tc("center"), href: "/help" },
    { label: tc("install"), href: "/help/install/iphone" },
    { label: "iPhone" },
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
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="iPhone eSIM installation"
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

        {/* Steps */}
        <div className="space-y-16 mb-20">
          <HelpStep
            number={1}
            title={t("step1Title")}
            description={t("step1Desc")}
            imageSrc="/images/help-iphone-step-1.png"
            imageAlt={t("step1Alt")}
            tip={t("step1Tip")}
          />

          <HelpStep
            number={2}
            title={t("step2Title")}
            description={t("step2Desc")}
            imageSrc="/images/help-iphone-step-2.png"
            imageAlt={t("step2Alt")}
          />

          <HelpStep
            number={3}
            title={t("step3Title")}
            description={t("step3Desc")}
            imageSrc="/images/help-iphone-step-3.png"
            imageAlt={t("step3Alt")}
            tip={t("step3Tip")}
            warning={t("step3Warning")}
          />

          <HelpStep
            number={4}
            title={t("step4Title")}
            description={t("step4Desc")}
            imageSrc="/images/help-iphone-step-4.png"
            imageAlt={t("step4Alt")}
            tip={t("step4Tip")}
          />

          <HelpStep
            number={5}
            title={t("step5Title")}
            description={t("step5Desc")}
            imageSrc="/images/help-iphone-step-5.png"
            imageAlt={t("step5Alt")}
            tip={t("step5Tip")}
          />
        </div>

        {/* Troubleshooting Tips */}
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
              description={t("tipBeforeTravel")}
            />
            <TipCard
              variant="tip"
              title={tc("tip")}
              description={t("tipTwoNumbers")}
            />
            <TipCard
              variant="warning"
              title={tc("important")}
              description={t("tipDontDelete")}
            />
          </div>
        </motion.div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <h3 className="text-3xl font-extrabold text-[var(--color-navy)] mb-8">
            {tc("faqTitle")}
          </h3>
          <div className="space-y-4">
            <div className="p-6 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="font-bold text-[var(--color-navy)] mb-2">
                {t("faq1Q")}
              </h4>
              <p className="text-[var(--color-ink-2)] text-sm">
                {t("faq1A")}
              </p>
            </div>

            <div className="p-6 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="font-bold text-[var(--color-navy)] mb-2">
                {t("faq2Q")}
              </h4>
              <p className="text-[var(--color-ink-2)] text-sm">
                {t("faq2A")}
              </p>
            </div>

            <div className="p-6 bg-white border border-[var(--color-line)] rounded-3xl">
              <h4 className="font-bold text-[var(--color-navy)] mb-2">
                {t("faq3Q")}
              </h4>
              <p className="text-[var(--color-ink-2)] text-sm">
                {t("faq3A")}
              </p>
            </div>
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
