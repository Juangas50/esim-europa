"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import Logo from "@/components/ui/Logo";
import {
  HelpHero,
  HelpCard,
  BottomHelpBanner,
} from "@/components/help";

export default function HelpPage() {
  const t = useTranslations("help.index");
  const tc = useTranslations("help.common");

  const helpCategories = [
    {
      title: t("iphoneTitle"),
      description: t("iphoneDesc"),
      href: "/help/install/iphone",
      icon: "📱",
    },
    {
      title: t("androidTitle"),
      description: t("androidDesc"),
      href: "/help/install/android",
      icon: "🤖",
    },
    {
      title: t("qrTitle"),
      description: t("qrDesc"),
      href: "/help/qr",
      icon: "📲",
    },
    {
      title: t("activationTitle"),
      description: t("activationDesc"),
      href: "/help/activation",
      icon: "⚡",
    },
    {
      title: t("troubleshootingTitle"),
      description: t("troubleshootingDesc"),
      href: "/help/troubleshooting",
      icon: "🔧",
    },
    {
      title: tc("faqTitle"),
      description: t("faqDesc"),
      href: "/help/faq",
      icon: "❓",
    },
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
        title={tc("center")}
        subtitle={t("heroSubtitle")}
        description={t("heroDesc")}
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="Help center"
      />

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[var(--color-navy)] text-center mb-4">
            {t("heading")}
          </h2>
          <p className="text-center text-[var(--color-ink-2)] text-lg max-w-2xl mx-auto">
            {t("intro")}
          </p>
        </motion.div>

        {/* Help Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {helpCategories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.5 }}
            >
              <HelpCard
                title={category.title}
                description={category.description}
                href={category.href}
                icon={category.icon}
              />
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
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
