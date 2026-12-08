"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import Button from "@/components/ui/Button";
import FlagIcon from "@/components/ui/FlagIcon";

interface DestinationHeroProps {
  country: string;
  code: string;
  headline: string;
  subheadline: string;
  priceUSD?: string;
  validityDays?: number;
}

export default function DestinationHero({
  country,
  code,
  headline,
  subheadline,
  priceUSD,
  validityDays,
}: DestinationHeroProps) {
  const locale = useLocale();
  const t = useTranslations("destinos");

  return (
    <section className="flex items-center pt-14 pb-16 px-4 bg-[var(--color-cream)] border-b border-[var(--color-line)]">
      <div className="w-full max-w-6xl mx-auto">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <FlagIcon code={code} size="lg" />
            <span className="text-lg font-bold text-[var(--color-navy)] tracking-tight">
              {country}
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl max-w-3xl">{headline}</h1>

          <p className="text-xl text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
            {subheadline}
          </p>

          {(priceUSD || validityDays) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl pt-4">
              {priceUSD && (
                <div className="border-t border-[var(--color-navy)] pt-4">
                  <p className="eyebrow !text-[var(--color-ink-2)] mb-2">{t("from")}</p>
                  <p className="display-number text-3xl">{priceUSD}</p>
                </div>
              )}
              {validityDays ? (
                <div className="border-t border-[var(--color-navy)] pt-4">
                  <p className="eyebrow !text-[var(--color-ink-2)] mb-2">{t("validity")}</p>
                  <p className="display-number text-3xl">
                    {t("validityDays", { days: validityDays })}
                  </p>
                </div>
              ) : null}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Link href={`/${locale}/compra`}>
              <Button variant="primary" size="lg">
                {t("buyCta", { country })}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
