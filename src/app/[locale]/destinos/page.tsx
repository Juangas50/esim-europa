import { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import FlagIcon from "@/components/ui/FlagIcon";

// Solo destinos que tienen ficha propia. Sin cifras de cobertura: no hay una
// fuente verificada para publicarlas.
const DESTINATIONS = [
  { code: "ES", slug: "espana" },
  { code: "IT", slug: "italia" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "destinos" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function DestinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "destinos" });
  const names = new Intl.DisplayNames([locale], { type: "region" });

  return (
    <div className="min-h-screen bg-[var(--color-cream)] pt-14 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-14 max-w-2xl">
          <h1 className="text-4xl md:text-5xl text-[var(--color-navy)] mb-4">{t("title")}</h1>
          <p className="text-lg text-[var(--color-ink-2)]">{t("subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DESTINATIONS.map((dest) => (
            <Link
              key={dest.slug}
              href={`/${locale}/destinos/${dest.slug}`}
              className="group rounded-lg bg-white border border-[var(--color-line)] p-6 hover:border-[var(--color-navy)] transition-colors"
            >
              <FlagIcon code={dest.code} size="lg" className="mb-4" />
              <h2 className="text-xl text-[var(--color-navy)] mb-3">
                {names.of(dest.code) ?? dest.code}
              </h2>
              <span className="text-sm font-semibold text-[var(--color-navy)] underline underline-offset-4">
                {t("viewDetails")}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-14 rounded-lg bg-white border border-[var(--color-line)] p-8">
          <h2 className="text-2xl text-[var(--color-navy)] mb-3">{t("moreTitle")}</h2>
          <p className="text-[var(--color-ink-2)] mb-4">{t("moreBody")}</p>
          <Link
            href={`/${locale}`}
            className="font-semibold text-[var(--color-navy)] underline underline-offset-4"
          >
            {t("moreCta")}
          </Link>
        </div>
      </div>
    </div>
  );
}
