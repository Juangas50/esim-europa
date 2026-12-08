"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";

const LANG: Record<string, string> = { es: "es-AR", pt: "pt-BR" };

/**
 * Mantiene <html lang> sincronizado al cambiar de idioma con navegación del
 * cliente (ES↔PT sin recarga). El HTML inicial ya sale con el lang correcto
 * desde el RootLayout.
 */
export default function HtmlLang() {
  const locale = useLocale();
  useEffect(() => {
    document.documentElement.lang = LANG[locale] ?? locale;
  }, [locale]);
  return null;
}
