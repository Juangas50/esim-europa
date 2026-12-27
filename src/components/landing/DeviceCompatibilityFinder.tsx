"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { MagnifyingGlass, Check, WarningCircle, Info } from "@phosphor-icons/react";
import devices from "@/data/esim-devices.json";
import { WHATSAPP_URL } from "@/config/constants";
import { getCompatiblePlanIds } from "@/lib/plan-compatibility";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function DeviceCompatibilityFinder() {
  const tm = useTranslations("misc");
  const tf = useTranslations("compatibility.finder");
  const locale = useLocale();
  // La lista de modelos trae "generación" en español; solo se traduce al mostrarlo.
  const modelLabel = (model: string) => model.replace("generación", tf("generation"));
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  // Búsqueda con autocompletado
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase().trim();
    const results: { manufacturer: string; model: string; icon: string }[] = [];

    devices.manufacturers.forEach((mfg) => {
      const mfgLower = mfg.name.toLowerCase();

      mfg.models.forEach((model) => {
        const modelLower = model.toLowerCase();

        // Búsqueda: por modelo, por fabricante, o por palabra clave
        const matchesModel = modelLower.startsWith(query) || modelLower.includes(query);
        const matchesMfg = mfgLower.startsWith(query);

        if (matchesModel || matchesMfg) {
          results.push({
            manufacturer: mfg.name,
            model,
            icon: mfg.icon,
          });
        }
      });
    });

    // Ordenar: coincidencias exactas primero
    return results.sort((a, b) => {
      const aExact = a.model.toLowerCase() === query;
      const bExact = b.model.toLowerCase() === query;
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;
      return a.model.localeCompare(b.model);
    }).slice(0, 8);
  }, [searchQuery]);

  // Verificar si el dispositivo está en la lista
  const isCompatible = useMemo(() => {
    if (!selectedDevice) return null;

    for (const mfg of devices.manufacturers) {
      if (mfg.models.includes(selectedDevice)) {
        return { compatible: true, manufacturer: mfg.name };
      }
    }
    return { compatible: false };
  }, [selectedDevice]);

  return (
    <div className="space-y-6">
      {/* Búsqueda */}
      <div className="relative w-full">
        {/* La lupa se centra sobre el campo, no sobre el campo más el aviso de abajo */}
        <div className="relative">
          <MagnifyingGlass
            size={20}
            weight="bold"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-ink-2)] pointer-events-none"
          />
          <input
            type="text"
            placeholder={tf("placeholder")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedDevice(null);
            }}
            className="w-full pl-12 pr-4 py-3.5 rounded-md border border-[var(--color-border)] bg-white text-sm text-[var(--color-navy)] placeholder:text-[var(--color-ink-2)] focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50 focus:border-[var(--color-coral)] transition-all"
          />
        </div>

        {/* Resultados de búsqueda */}
        <AnimatePresence>
          {searchQuery && searchResults.length > 0 && !selectedDevice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute top-full left-0 right-0 mt-2 bg-white border border-[var(--color-border)] rounded-md shadow-lg z-10 max-h-64 overflow-y-auto"
            >
              {searchResults.map((result, idx) => (
                <motion.button
                  key={`${result.manufacturer}-${result.model}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  onClick={() => setSelectedDevice(result.model)}
                  className="w-full text-left px-4 py-2.5 hover:bg-[var(--color-cream)] border-b border-[var(--color-border)] last:border-b-0 transition-colors group"
                >
                  <p className="text-sm font-medium text-[var(--color-navy)] ">
                    {modelLabel(result.model)}
                  </p>
                  <p className="text-xs text-[var(--color-ink-2)]">{result.manufacturer}</p>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sin resultados */}
        {searchQuery && searchResults.length === 0 && !selectedDevice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-2 p-3 text-center text-xs text-[var(--color-ink-2)]"
          >
            {tf("notListed")}
          </motion.div>
        )}
      </div>

      {/* Tarjeta de resultado */}
      <AnimatePresence>
        {selectedDevice && isCompatible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`p-6 rounded-lg border ${
              isCompatible.compatible
                ? "border-[var(--color-success)] bg-[var(--color-success-bg)]"
                : "border-[var(--color-gold)] bg-[var(--color-warning-bg)]"
            }`}
          >
            {isCompatible.compatible ? (
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[var(--color-success)] flex items-center justify-center flex-shrink-0">
                  <Check size={24} weight="bold" className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg text-[var(--color-navy)] mb-1">
                    {tf("compatibleTitle")}
                  </h3>
                  <p className="text-base font-semibold text-[var(--color-navy)] mb-3">
                    {modelLabel(selectedDevice)}
                  </p>
                  <ul className="space-y-2 text-sm text-[var(--color-ink)] mb-4">
                    <li className="flex items-center gap-2">
                      <Check size={14} weight="bold" className="text-[var(--color-success)] shrink-0" />
                      {tf("featureEsim")}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} weight="bold" className="text-[var(--color-success)] shrink-0" />
                      {tf("featureDualSim")}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} weight="bold" className="text-[var(--color-success)] shrink-0" />
                      {tf("featureQr")}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} weight="bold" className="text-[var(--color-success)] shrink-0" />
                      {tf("featureRuta34")}
                    </li>
                  </ul>
                  <button
                    onClick={() => window.location.href = `/${locale}/compra`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[var(--color-coral)] hover:bg-[var(--color-coral-hover)] text-[var(--color-ink)] font-bold uppercase tracking-[0.06em] text-[13px] transition-colors duration-200 active:scale-95"
                  >
                    {tf("buy")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[var(--color-gold)] flex items-center justify-center flex-shrink-0">
                  <WarningCircle size={24} weight="bold" className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg text-[var(--color-navy)] mb-1">
                    {tf("notGuaranteedTitle")}
                  </h3>
                  <p className="text-base font-semibold text-[var(--color-navy)] mb-3">
                    {modelLabel(selectedDevice)}
                  </p>
                  <p className="text-sm text-[var(--color-ink)] mb-4">
                    {tf("notGuaranteedBody")}
                  </p>
                  <button
                    onClick={() => window.location.href = WHATSAPP_URL}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[var(--color-navy)] hover:bg-[var(--color-navy-hover)] text-white font-bold uppercase tracking-[0.06em] text-[13px] transition-colors duration-200 active:scale-95"
                  >
                    {tf("askWhatsapp")}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Botón para limpiar */}
      {selectedDevice && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => {
            setSelectedDevice(null);
            setSearchQuery("");
          }}
          className="text-sm text-[var(--color-ink-2)] hover:text-[var(--color-coral)] transition-colors"
        >
          {tf("searchAgain")}
        </motion.button>
      )}

      {/* Info de verificación - siempre visible debajo */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="p-4 rounded-md bg-white border border-[var(--color-border)]"
      >
        <p className="flex items-center gap-1.5 text-xs text-[var(--color-ink-2)] font-medium mb-2">
          <Info size={14} weight="bold" className="text-[var(--color-navy)]" /> <span className="font-bold">{tm("verifyMethod")}</span>
        </p>
        <p className="text-xs text-[var(--color-ink)]">
          {tm.rich("verifyBody", {
            code: (c) => <span className="font-mono font-bold">{c}</span>,
            eid: (c) => <span className="font-bold">{c}</span>,
          })}
        </p>
      </motion.div>
    </div>
  );
}
