"use client";

import { useState, useEffect } from "react";
import { WHATSAPP_URL } from "@/config/constants";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import InternationalCallsTable from "./InternationalCallsTable";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const FAQ_KEYS = [
  "chip_vs_esim", "what", "compatible", "whatsapp", "qr_receive", "when_starts",
  "number", "when", "costs", "no_email", "not_working", "needs", "international_calls",
] as const;

function FAQItem({
  question,
  answer,
  isOpen,
  onToggle,
  index,
  itemKey,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  index: number;
  itemKey?: string;
}) {
  const tc = useTranslations("faq.calls");
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: EASE_OUT }}
      className="group border-b border-[var(--color-border)]"
      id={itemKey ? `faq-${itemKey}` : undefined}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-4 py-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-bold text-[var(--color-navy)] text-base leading-snug">
          {question}
        </span>
        <div
          className={`shrink-0 w-7 h-7 rounded-sm flex items-center justify-center mt-0.5 transition-colors duration-200 ${
            isOpen
              ? "bg-[var(--color-coral)] text-[var(--color-ink)]"
              : "border border-[var(--color-border)] text-[var(--color-ink)]"
          }`}
        >
          {isOpen ? <Minus size={16} weight="bold" /> : <Plus size={16} weight="bold" />}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="pb-6 space-y-4">
              {itemKey === "international_calls" ? (
                <div className="space-y-4">
                  <p className="text-[var(--color-ink)] leading-relaxed">
                    {tc("intro")}
                  </p>
                  <div className="bg-white border border-[var(--color-border)] p-4 rounded-md">
                    <p className="text-xs font-semibold text-[var(--color-navy)] mb-3">{tc("tableHeading")}</p>
                    <InternationalCallsTable />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--color-navy)]">{tc("howHeading")}</p>
                    <ul className="space-y-1 text-xs text-[var(--color-ink)] leading-relaxed list-disc pl-4">
                      <li>{tc("how1")}</li>
                      <li>{tc("how2")}</li>
                      <li>{tc("how3")}</li>
                      <li>{tc("how4")}</li>
                      <li>{tc("how5")}</li>
                    </ul>
                  </div>
                  <div className="p-3 rounded-md border-l-4 border-[var(--color-coral)] bg-white">
                    <p className="text-xs text-[var(--color-ink)] leading-relaxed">
                      <strong>{tc("tipLabel")}</strong> {tc("tip")}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-[var(--color-ink)] leading-relaxed max-w-[640px] whitespace-pre-line">
                  {answer}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const KEY_INDEX: Record<string, number> = Object.fromEntries(
  FAQ_KEYS.map((k, i) => [k, i])
);

export default function FAQ() {
  const t = useTranslations("faq");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#faq-")) return;
      const key = hash.replace("#faq-", "");
      const idx = KEY_INDEX[key];
      if (idx != null) {
        setOpenIndex(idx);
        setTimeout(() => {
          document.getElementById(`faq-${key}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section id="faq" className="py-16 sm:py-20 px-4 sm:px-6 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mb-10"
        >
          <h2 className="mb-5">
            {t("title")}
          </h2>
          <p className="text-lg text-[var(--color-ink-2)] max-w-2xl">
            {t("moreQuestion")}{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-navy)] font-bold underline decoration-[var(--color-coral)] decoration-2 underline-offset-4 hover:text-[var(--color-ink-2)] transition-colors"
            >
              {t("moreCta")}
            </a>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-12 border-t-2 border-[var(--color-navy)] md:[&>div:nth-child(2)]:border-t-0">
          {FAQ_KEYS.map((key, i) => (
            // La tabla de minutos no cabe en media rejilla: al abrirla ocupa las dos columnas
            <div key={key} className={key === "international_calls" && openIndex === i ? "md:col-span-2" : undefined}>
              <FAQItem
                question={t(`items.${key}.q`)}
                answer={t(`items.${key}.a`)}
                isOpen={openIndex === i}
                onToggle={() => toggle(i)}
                index={i}
                itemKey={key}
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
