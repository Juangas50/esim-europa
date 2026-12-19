"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { MagnifyingGlass, Check } from "@phosphor-icons/react";
import { useTranslations, useLocale } from "next-intl";
import { formatUSD } from "@/lib/utils";
import Icon, { type BrandIconName } from "@/components/ui/Icon";
import FlagIcon from "@/components/ui/FlagIcon";
import { sortByPosition } from "@/lib/plans";
import type { Plan } from "@/types";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const BENEFIT_ITEMS: ReadonlyArray<{ key: "apps" | "instant" | "nopermanence" | "coverage"; icon: BrandIconName }> = [
  { key: "apps", icon: "datos" },
  { key: "instant", icon: "esim" },
  { key: "nopermanence", icon: "duracion" },
  { key: "coverage", icon: "europa" },
];

// Países con cobertura en planes UE
// Estados Unidos está disponible en Plus, Total, Max, Premium (NO en Básico)
const COUNTRY_DATA = {
  featured: [
    { name: "España", flag: "🇪🇸", code: "ES" },
    { name: "Francia", flag: "🇫🇷", code: "FR" },
    { name: "Italia", flag: "🇮🇹", code: "IT" },
    { name: "Alemania", flag: "🇩🇪", code: "DE" },
    { name: "Portugal", flag: "🇵🇹", code: "PT" },
  ],
  all: [
    { name: "Austria", flag: "🇦🇹", code: "AT", allPlans: true },
    { name: "Bélgica", flag: "🇧🇪", code: "BE", allPlans: true },
    { name: "Bulgaria", flag: "🇧🇬", code: "BG", allPlans: true },
    { name: "Chipre", flag: "🇨🇾", code: "CY", allPlans: true },
    { name: "Croacia", flag: "🇭🇷", code: "HR", allPlans: true },
    { name: "Rep. Checa", flag: "🇨🇿", code: "CZ", allPlans: true },
    { name: "Dinamarca", flag: "🇩🇰", code: "DK", allPlans: true },
    { name: "Eslovaquia", flag: "🇸🇰", code: "SK", allPlans: true },
    { name: "Eslovenia", flag: "🇸🇮", code: "SI", allPlans: true },
    { name: "Estonia", flag: "🇪🇪", code: "EE", allPlans: true },
    { name: "Estados Unidos", flag: "🇺🇸", code: "US", allPlans: false, excludes: "local-s" },
    { name: "Finlandia", flag: "🇫🇮", code: "FI", allPlans: true },
    { name: "Grecia", flag: "🇬🇷", code: "GR", allPlans: true },
    { name: "Hungría", flag: "🇭🇺", code: "HU", allPlans: true },
    { name: "Irlanda", flag: "🇮🇪", code: "IE", allPlans: true },
    { name: "Islandia", flag: "🇮🇸", code: "IS", allPlans: true },
    { name: "Kosovo", flag: "🇽🇰", code: "XK", allPlans: true },
    { name: "Letonia", flag: "🇱🇻", code: "LV", allPlans: true },
    { name: "Liechtenstein", flag: "🇱🇮", code: "LI", allPlans: true },
    { name: "Lituania", flag: "🇱🇹", code: "LT", allPlans: true },
    { name: "Luxemburgo", flag: "🇱🇺", code: "LU", allPlans: true },
    { name: "Malta", flag: "🇲🇹", code: "MT", allPlans: true },
    { name: "Moldavia", flag: "🇲🇩", code: "MD", allPlans: true },
    { name: "Mónaco", flag: "🇲🇨", code: "MC", allPlans: true },
    { name: "Holanda", flag: "🇳🇱", code: "NL", allPlans: true },
    { name: "Noruega", flag: "🇳🇴", code: "NO", allPlans: true },
    { name: "Polonia", flag: "🇵🇱", code: "PL", allPlans: true },
    { name: "Reino Unido", flag: "🇬🇧", code: "GB", allPlans: true },
    { name: "Rumania", flag: "🇷🇴", code: "RO", allPlans: true },
    { name: "Suecia", flag: "🇸🇪", code: "SE", allPlans: true },
    { name: "Suiza", flag: "🇨🇭", code: "CH", allPlans: true },
    { name: "Turquía", flag: "🇹🇷", code: "TR", allPlans: true },
    { name: "Ucrania", flag: "🇺🇦", code: "UA", allPlans: true },
    { name: "Vaticano", flag: "🇻🇦", code: "VA", allPlans: true },
  ],
};

interface BenefitsProps {
  plans: Plan[];
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export default function Benefits({ plans }: BenefitsProps) {
  const t = useTranslations("benefits");
  const locale = useLocale();
  const [searchQuery, setSearchQuery] = useState("");

  const allCountries = useMemo(
    () => [
      ...COUNTRY_DATA.featured.map((c) => ({ ...c, allPlans: true })),
      ...COUNTRY_DATA.all,
    ],
    []
  );

  // Nombre localizado (es/pt) a partir del código ISO; si el runtime no lo
  // soporta, se usa el nombre en español de COUNTRY_DATA.
  const localizedName = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      names = null;
    }
    return (code: string, fallback: string) => {
      try {
        return names?.of(code) ?? fallback;
      } catch {
        return fallback;
      }
    };
  }, [locale]);

  const filteredCountries = useMemo(() => {
    const query = normalizeText(searchQuery.trim());
    if (!query) return [];
    return allCountries
      .map((country) => ({ ...country, label: localizedName(country.code, country.name) }))
      .filter(
        (country) =>
          normalizeText(country.name).includes(query) ||
          normalizeText(country.label).includes(query) ||
          normalizeText(country.code) === query
      );
  }, [searchQuery, allCountries, localizedName]);

  // EE.UU. no está cubierto por el plan de entrada: solo se filtran los planes
  // cuando el resultado de la búsqueda es exactamente ese país.
  const isSearchingUS = useMemo(
    () => filteredCountries.length > 0 && filteredCountries.every((c) => c.code === "US"),
    [filteredCountries]
  );

  const displayPlans = useMemo(() => {
    // Mismos `plans` que recibe <Plans> en la Home (misma llamada a getPlans en
    // page.tsx), ordenados con la misma función que usa esa sección para que
    // el orden izquierda→derecha sea siempre idéntico.
    const mapped = sortByPosition(plans)
      .filter((plan) => plan.type === "local")
      .map((plan) => {
        const normalizedName = plan.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "");
        return {
          name: plan.name,
          gb: (plan.eu_data_gb || plan.data_gb || 0).toString(),
          // El checkout matchea por `id` (StepPlan.tsx / plans-server.ts), no por slug.
          href: plan.id,
          price: formatUSD(plan.price_usd),
          recommended: plan.is_popular || false,
          // El plan de entrada (Básico) es el único sin cobertura en EE.UU.
          excludesUS: normalizedName.includes("basico"),
          id: plan.id,
        };
      });

    if (isSearchingUS) {
      return mapped.filter((plan) => !plan.excludesUS);
    }
    return mapped;
  }, [plans, isSearchingUS]);

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto">
        {/* Header - Ultra compacto */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mb-12"
        >
          <h2 className="max-w-2xl">
            {t("title")}
          </h2>
        </motion.div>

        {/* Qué comprás: lista con líneas, sin cards */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-10 mb-14"
        >
          {BENEFIT_ITEMS.slice(0, 3).map(({ key, icon }) => (
            <motion.div
              key={key}
              variants={fadeUp}
              className="border-t-2 border-[var(--color-navy)] pt-6"
            >
              <Icon name={icon} size="lg" className="mb-5" />
              <h3 className="text-xl text-[var(--color-navy)] mb-2">
                {t(`items.${key}.title`)}
              </h3>
              <p className="text-[15px] text-[var(--color-ink-2)] leading-relaxed">
                {t(`items.${key}.desc`)}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Coverage Card - Full Width Premium Experience */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="rounded-lg bg-white border border-[var(--color-border)] p-5 sm:p-7 space-y-6"
        >
          {/* Header Compacto */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <Icon name="europa" size="lg" />
              <div>
                <h3 className="text-xl text-[var(--color-navy)]">
                  {t("items.coverage.title")}
                </h3>
                <p className="text-xs text-[var(--color-ink-2)]">
                  {t("items.coverage.desc")}
                </p>
              </div>
            </div>
          </div>

          {/* Search - El Protagonista */}
          <div className="relative">
            <MagnifyingGlass
              size={20}
              weight="bold"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-ink-2)]"
            />
            <input
              type="text"
              placeholder={t("search.placeholder")}
              aria-label={t("search.label")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-md border border-[var(--color-border)] bg-white text-sm text-[var(--color-navy)] placeholder:text-[var(--color-ink-2)] focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50 focus:border-[var(--color-coral)]/80 transition-all"
            />
          </div>

          {/* Países Populares - Chips elegantes */}
          <div>
            <p className="eyebrow !text-[var(--color-ink-2)] mb-3">{t("search.popular")}</p>
            <div className="flex flex-wrap gap-2">
              {COUNTRY_DATA.featured.map(({ name, flag, code }) => (
                <motion.button
                  key={code}
                  type="button"
                  onClick={() => setSearchQuery(localizedName(code, name))}
                  aria-label={localizedName(code, name)}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[var(--color-border)] hover:border-[var(--color-navy)] hover:bg-[var(--color-cream)]/12 transition-all text-xs font-medium text-[var(--color-navy)]"
                >
                  <FlagIcon code={code} size="sm" />
                  <span>{code}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Resultados de búsqueda */}
          <AnimatePresence>
            {searchQuery.trim() && filteredCountries.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-2 max-h-[240px] overflow-y-auto p-0.5" role="list">
                  {filteredCountries.map((country, idx) => (
                    <motion.div
                      key={country.code}
                      role="listitem"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-cream)] hover:border-[var(--color-coral)]/30 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <FlagIcon code={country.code} size="md" />
                        <div>
                          <p className="text-xs font-semibold text-[var(--color-navy)]">{country.label}</p>
                          <p className="text-[11px] text-[var(--color-ink-2)]">4G/5G</p>
                        </div>
                      </div>
                      <Check size={16} weight="bold" className="text-[var(--color-success)]" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sin resultados */}
          {searchQuery.trim() && filteredCountries.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-4"
            >
              <p className="text-xs text-[var(--color-ink-2)]">{t("search.noResults")}</p>
            </motion.div>
          )}

          {/* Planes - Productos Premium */}
          <div className="border-t border-[var(--color-border)] pt-6">
            <p className="eyebrow !text-[var(--color-ink-2)] mb-3">{t("search.choosePlan")}</p>
            <div className="grid grid-cols-5 gap-2">
              {displayPlans.map((plan) => (
                <motion.a
                  key={plan.href}
                  href={`/${locale}/compra?plan=${plan.href}`}
                  whileTap={{ scale: 0.98 }}
                  className={`flex flex-col items-center justify-center p-3 rounded-md border transition-colors group cursor-pointer relative ${
                    plan.recommended
                      ? "border-[var(--color-coral)] border-2 bg-white"
                      : "border-[var(--color-border)] bg-white hover:border-[var(--color-navy)]"
                  }`}
                >
                  {plan.recommended && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-1 rounded-sm bg-[var(--color-coral)] text-[var(--color-ink)] text-[9px] font-bold whitespace-nowrap">
                      {t("search.recommended")}
                    </div>
                  )}
                  <p className={`text-xs font-bold text-[var(--color-navy)] transition-colors text-center ${plan.recommended ? "mt-4" : ""}`}>{plan.name}</p>
                  <p className="display-number text-xl mt-1.5">{plan.gb}</p>
                  <p className="text-[9px] text-[var(--color-ink-2)] mt-0.5">{t("search.gbEu")}</p>
                  <p className="text-[10px] font-semibold text-[var(--color-navy)] mt-1.5 text-center">{plan.price}</p>
                </motion.a>
              ))}
            </div>
            <p className="text-xs text-[var(--color-ink-2)] text-center mt-3">
              {t("search.afterPlan")}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
