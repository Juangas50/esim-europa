"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { List, X } from "@phosphor-icons/react";
import { useTranslations, useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Logo from "@/components/ui/Logo";
import FlagIcon from "@/components/ui/FlagIcon";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const handler = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // Ocultar al bajar (solo después de 80px), mostrar al subir
      if (y > lastY.current && y > 80) {
        setHidden(true);
      } else if (y < lastY.current) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Cierra el menú al cambiar de ruta
  useEffect(() => setOpen(false), [pathname]);

  const navLinks = [
    { label: t("howItWorks"), href: `/${locale}#como-funciona` },
    { label: t("plans"), href: `/${locale}#planes` },
    { label: t("destinations"), href: `/${locale}/destinos` },
    { label: t("faq"), href: `/${locale}#faq` },
  ];

  const otherLocale = locale === "es" ? "pt" : "es";
  const switchLocale = () => {
    const newPath = pathname.replace(`/${locale}`, `/${otherLocale}`);
    router.push(newPath);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: hidden && !open ? "-100%" : 0, opacity: hidden && !open ? 0 : 1 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 bg-[var(--color-cream)] border-b transition-colors duration-200",
          scrolled ? "border-[var(--color-border)]" : "border-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
          {/* Logo */}
          <a href={`/${locale}`} className="flex shrink-0 items-center" aria-label="RUTA34">
            <Logo variant="primary" className="h-8 sm:h-9" />
          </a>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[var(--color-navy)] hover:text-[var(--color-coral)] transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={switchLocale}
              title={otherLocale === "pt" ? "Ver em Português" : "Ver en Español"}
              className="flex items-center gap-2 text-xs font-bold text-[var(--color-navy)] px-2.5 py-2 rounded-md border border-[var(--color-border)] hover:border-[var(--color-navy)] transition-colors"
            >
              <FlagIcon code={otherLocale === "pt" ? "BR" : "AR"} size="md" />
              <span className="uppercase tracking-[0.1em]">
                {otherLocale === "pt" ? "PT" : "ES"}
              </span>
            </button>

            <a
              href={`/${locale}#planes`}
              className="inline-flex items-center bg-[var(--color-coral)] text-[var(--color-ink)] text-[13px] font-bold uppercase tracking-[0.06em] px-5 py-2.5 rounded-md hover:bg-[var(--color-coral-hover)] motion-safe:active:scale-[0.98] transition-colors"
            >
              {t("buyNow")}
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 -mr-2 text-[var(--color-navy)]"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.div
                  key="x"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                >
                  <X size={24} weight="bold" />
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                >
                  <List size={24} weight="bold" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[var(--color-cream)] flex flex-col justify-center gap-2 px-6 pt-16"
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.05 * (i + 1), duration: 0.35, ease: EASE_OUT }}
                className="flex items-baseline gap-4 border-b border-[var(--color-border)] py-5 text-3xl font-extrabold tracking-tight text-[var(--color-navy)]"
              >
                <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
                {link.label}
              </motion.a>
            ))}

            <motion.a
              href={`/${locale}#planes`}
              onClick={() => setOpen(false)}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.35, ease: EASE_OUT }}
              className="mt-6 inline-flex items-center justify-center bg-[var(--color-coral)] text-[var(--color-ink)] text-sm font-bold uppercase tracking-[0.06em] px-8 py-4 rounded-md"
            >
              {t("buyNow")}
            </motion.a>

            <motion.button
              onClick={switchLocale}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-2 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[var(--color-navy)] border border-[var(--color-border)] rounded-md px-5 py-3"
            >
              <FlagIcon code={otherLocale === "pt" ? "BR" : "AR"} size="md" />
              {otherLocale === "pt" ? "Ver em Português" : "Ver en Español"}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
