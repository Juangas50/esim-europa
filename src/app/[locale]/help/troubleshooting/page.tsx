"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { WHATSAPP_URL } from "@/config/constants";
import { motion, AnimatePresence } from "framer-motion";
import { CaretDown } from "@phosphor-icons/react";
import Glyph from "@/components/ui/Glyph";
import Logo from "@/components/ui/Logo";
import {
  HelpHero,
  Breadcrumb,
  BottomHelpBanner,
} from "@/components/help";

interface ProblemItem {
  id: string;
  title: string;
  symptoms: string[];
  solutions: string[];
}

export default function TroubleshootingPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const t = useTranslations("help.troubleshooting");
  const tc = useTranslations("help.common");

  const breadcrumbItems = [
    { label: tc("center"), href: "/help" },
    { label: t("title") },
  ];

  const problems: ProblemItem[] = [
    {
      id: "no-internet",
      title: t("noInternetTitle"),
      symptoms: [
        t("noInternetSymptom1"),
        t("noInternetSymptom2"),
        t("noInternetSymptom3"),
      ],
      solutions: [
        t("noInternetFix1"),
        t("noInternetFix2"),
        t("noInternetFix3"),
        t("noInternetFix4"),
        t("noInternetFix5"),
      ],
    },
    {
      id: "qr-not-work",
      title: t("qrTitle"),
      symptoms: [
        t("qrSymptom1"),
        t("qrSymptom2"),
        t("qrSymptom3"),
      ],
      solutions: [
        t("qrFix1"),
        t("qrFix2"),
        t("qrFix3"),
        t("qrFix4"),
        t("qrFix5"),
      ],
    },
    {
      id: "esim-not-appears",
      title: t("missingTitle"),
      symptoms: [
        t("missingSymptom1"),
        t("missingSymptom2"),
        t("missingSymptom3"),
      ],
      solutions: [
        t("restart"),
        t("missingFix2"),
        t("missingFix3"),
        t("missingFix4"),
        t("missingFix5"),
      ],
    },
    {
      id: "sm-dp-error",
      title: t("errorTitle"),
      symptoms: [
        t("errorSymptom1"),
        t("errorSymptom2"),
        t("errorSymptom3"),
      ],
      solutions: [
        t("errorFix1"),
        t("errorFix2"),
        t("errorFix3"),
        t("errorFix4"),
        t("errorFix5"),
      ],
    },
    {
      id: "data-off",
      title: t("dataOffTitle"),
      symptoms: [
        t("dataOffSymptom1"),
        t("dataOffSymptom2"),
        t("dataOffSymptom3"),
      ],
      solutions: [
        t("dataOffFix1"),
        t("dataOffFix2"),
        t("dataOffFix3"),
        t("restart"),
        t("dataOffFix5"),
      ],
    },
    {
      id: "calls-sms",
      title: t("callsTitle"),
      symptoms: [
        t("callsSymptom1"),
        t("callsSymptom2"),
        t("callsSymptom3"),
      ],
      solutions: [
        t("callsFix1"),
        t("callsFix2"),
        t("restart"),
        t("callsFix4"),
        t("callsFix5"),
      ],
    },
    {
      id: "slow-connection",
      title: t("slowTitle"),
      symptoms: [
        t("slowSymptom1"),
        t("slowSymptom2"),
        t("slowSymptom3"),
      ],
      solutions: [
        t("slowFix1"),
        t("restart"),
        t("slowFix3"),
        t("slowFix4"),
        t("slowFix5"),
      ],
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
        title={t("title")}
        subtitle={t("heroSubtitle")}
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="Troubleshooting"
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

        {/* Problems Accordion */}
        <div className="space-y-4">
          {problems.map((problem, index) => (
            <motion.div
              key={problem.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <button
                onClick={() =>
                  setOpenId(openId === problem.id ? null : problem.id)
                }
                className="w-full text-left p-6 bg-white border border-[var(--color-line)] rounded-3xl transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-[var(--color-navy)]">
                      {problem.title}
                    </h3>
                    <p className="text-sm text-[var(--color-ink-2)] mt-1">
                      {problem.symptoms.join(" • ")}
                    </p>
                  </div>
                  <motion.div
                    animate={{
                      rotate: openId === problem.id ? 180 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex-shrink-0 mt-1"
                  >
                    <CaretDown
                      size={20}
                      weight="bold"
                      className="text-[var(--color-coral)]"
                    />
                  </motion.div>
                </div>
              </button>

              <AnimatePresence>
                {openId === problem.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 py-6 bg-white/50 border-x border-b border-[var(--color-line)] rounded-b-3xl">
                      <h4 className="font-bold text-[var(--color-navy)] mb-4">
                        {t("solutionsLabel")}
                      </h4>
                      <ol className="space-y-3">
                        {problem.solutions.map((solution, idx) => (
                          <li
                            key={idx}
                            className="flex gap-4 text-[var(--color-ink-2)]"
                          >
                            <span className="font-bold text-[var(--color-navy)] flex-shrink-0">
                              {idx + 1}.
                            </span>
                            <span>{solution}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Still having issues */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-16"
        >
          <div className="p-8 rounded-3xl bg-[var(--color-navy)] text-white">
            <h3 className="text-2xl font-extrabold mb-4">{t("stillTitle")}</h3>
            <p className="mb-6 text-white/90">
              {t("stillBody")}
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

        <div className="mt-16">
          <BottomHelpBanner />
        </div>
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
