"use client";

import { useTranslations } from "next-intl";
import Glyph from "@/components/ui/Glyph";
import Logo from "@/components/ui/Logo";
import {
  HelpHero,
  Breadcrumb,
  FAQAccordion,
  BottomHelpBanner,
} from "@/components/help";
import { motion } from "framer-motion";
import { WHATSAPP_URL } from "@/config/constants";

export default function FAQPage() {
  const t = useTranslations("help.faq");
  const tc = useTranslations("help.common");
  const breadcrumbItems = [
    { label: tc("center"), href: "/help" },
    { label: tc("faqTitle") },
  ];

  const faqItems = [
    {
      id: "what-esim",
      question: t("esimQ"),
      answer:
        t("esimA"),
    },
    {
      id: "compatibility",
      question: t("compatibilityQ"),
      answer:
        t("compatibilityA"),
    },
    {
      id: "keep-number",
      question: t("keepNumberQ"),
      answer:
        t("keepNumberA"),
    },
    {
      id: "data-usage",
      question: t("dataUsageQ"),
      answer:
        t("dataUsageA"),
    },
    {
      id: "multiple-esims",
      question: t("multipleQ"),
      answer:
        t("multipleA"),
    },
    {
      id: "delete-esim",
      question: t("deleteQ"),
      answer:
        t("deleteA"),
    },
    {
      id: "airplane-mode",
      question: t("airplaneQ"),
      answer:
        t("airplaneA"),
    },
    {
      id: "roaming",
      question: t("roamingQ"),
      answer:
        t("roamingA"),
    },
    {
      id: "calls-sms",
      question: t("callsSmsQ"),
      answer:
        t("callsSmsA"),
    },
    {
      id: "validity",
      question: t("validityQ"),
      answer:
        t("validityA"),
    },
    {
      id: "shared-plan",
      question: t("sharedQ"),
      answer:
        t("sharedA"),
    },
    {
      id: "no-service",
      question: t("noDataQ"),
      answer:
        t("noDataA"),
    },
    {
      id: "coverage",
      question: t("coverageQ"),
      answer:
        t("coverageA"),
    },
    {
      id: "emergency",
      question: t("emergencyQ"),
      answer:
        t("emergencyA"),
    },
    {
      id: "change-settings",
      question: t("settingsQ"),
      answer:
        t("settingsA"),
    },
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
        title={tc("faqTitle")}
        subtitle={t("heroSubtitle")}
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="FAQ"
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

        {/* Categories */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-8">
              {t("groupEsim")}
            </h3>
            <FAQAccordion items={faqItems.slice(0, 8)} />
          </motion.div>
        </div>

        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-8">
              {t("groupData")}
            </h3>
            <FAQAccordion items={faqItems.slice(8, 15)} />
          </motion.div>
        </div>

        {/* Still have questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <div className="p-8 rounded-3xl bg-[var(--color-navy)] text-white text-center">
            <h3 className="text-2xl font-extrabold mb-4">{t("notFoundTitle")}</h3>
            <p className="mb-6 text-white/90 max-w-2xl mx-auto">
              {t("notFoundBody")}
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] text-white font-bold px-8 py-3 rounded-2xl transition-all"
            >
              <span><Glyph e="💬" size={20} /></span>
              {tc("whatsappButton")}
            </a>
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
