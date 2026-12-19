import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import Logo from "@/components/ui/Logo";

/**
 * 404 con identidad V2. Se muestra para cualquier ruta inexistente (/en,
 * /es/ayuda, /es/destinos/francia…). El proxy fija el locale del request, así
 * que /pt/... muestra la versión en portugués y el resto cae en español.
 */
export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "notFound" });

  return (
    <main className="min-h-[100dvh] bg-[var(--color-cream)] px-4 py-10">
      <div className="mx-auto max-w-xl">
        <Link href={`/${locale}`} aria-label="RUTA34" className="inline-block mb-16">
          <Logo variant="primary" className="h-9" />
        </Link>
        <p className="eyebrow mb-4">{t("eyebrow")}</p>
        <h1 className="text-4xl sm:text-5xl text-[var(--color-navy)] mb-4">{t("title")}</h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-2)] mb-10">{t("body")}</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center rounded-md bg-[var(--color-coral)] px-6 py-3 text-sm font-bold uppercase tracking-[0.06em] text-[var(--color-ink)] hover:bg-[var(--color-coral-hover)] transition-colors"
          >
            {t("home")}
          </Link>
          <Link
            href={`/${locale}#planes`}
            className="inline-flex items-center rounded-md border border-[var(--color-navy)] px-6 py-3 text-sm font-bold text-[var(--color-navy)] hover:bg-[var(--color-navy)] hover:text-white transition-colors"
          >
            {t("plans")}
          </Link>
          <Link
            href={`/${locale}/help`}
            className="px-2 py-3 text-sm font-bold text-[var(--color-navy)] underline underline-offset-4"
          >
            {t("help")}
          </Link>
        </div>
      </div>
    </main>
  );
}
