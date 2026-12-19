"use client";

import { useLocale } from "next-intl";
import Logo from "@/components/ui/Logo";
import { ArrowLeft } from "@phosphor-icons/react";

interface LegalLayoutProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

const COPY = {
  es: {
    back: "Volver al inicio",
    lastUpdated: "Última actualización:",
    rights: "Todos los derechos reservados.",
    terms: "Términos",
    privacy: "Privacidad",
    cookies: "Cookies",
  },
  pt: {
    back: "Voltar ao início",
    lastUpdated: "Última atualização:",
    rights: "Todos os direitos reservados.",
    terms: "Termos",
    privacy: "Privacidade",
    cookies: "Cookies",
  },
} as const;

export default function LegalLayout({ title, lastUpdated, children }: LegalLayoutProps) {
  const locale = useLocale() as "es" | "pt";
  const c = COPY[locale] ?? COPY.es;

  return (
    <div className="min-h-[100dvh] bg-[var(--color-cream)]">
      {/* Mini navbar */}
      <nav className="sticky top-0 z-10 bg-[var(--color-cream)] border-b border-black/[0.06] px-4 py-3">
        <div className="max-w-[800px] mx-auto flex items-center justify-between">
          <a href={`/${locale}`} aria-label="RUTA34" className="flex items-center"><Logo className="h-8" /></a>
          <a
            href={`/${locale}`}
            className="flex items-center gap-1.5 text-sm text-[var(--color-ink-2)] hover:text-[#1B2F4E] transition-colors"
          >
            <ArrowLeft size={14} weight="bold" />
            {c.back}
          </a>
        </div>
      </nav>

      {/* Contenido */}
      <div className="max-w-[800px] mx-auto px-4 py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1B2F4E] tracking-tight mb-2">
            {title}
          </h1>
          <p className="text-sm text-[var(--color-ink-2)]">
            {c.lastUpdated} {lastUpdated}
          </p>
        </div>

        <div className="prose-legal">{children}</div>
      </div>

      {/* Footer minimal */}
      <footer className="border-t border-black/[0.06] py-6 px-4 mt-12">
        <div className="max-w-[800px] mx-auto flex flex-col sm:flex-row justify-between gap-2 text-xs text-[var(--color-ink-2)]">
          <span>© {new Date().getFullYear()} RUTA34 Telecom. {c.rights}</span>
          <div className="flex gap-4">
            <a href={`/${locale}/terminos`} className="hover:text-[#1B2F4E] transition-colors">
              {c.terms}
            </a>
            <a href={`/${locale}/privacidad`} className="hover:text-[#1B2F4E] transition-colors">
              {c.privacy}
            </a>
            <a href={`/${locale}/cookies`} className="hover:text-[#1B2F4E] transition-colors">
              {c.cookies}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
