"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

interface DestinationHeroProps {
  country: string;
  flag: string;
  headline: string;
  subheadline: string;
  coverage: string;
  speed: string;
  priceUSD: string;
}

export default function DestinationHero({
  country,
  flag,
  headline,
  subheadline,
  coverage,
  speed,
  priceUSD,
}: DestinationHeroProps) {
  const locale = useLocale();
  const t = useTranslations("landing");

  return (
    <section className="min-h-[100dvh] flex items-center pt-24 pb-16 px-4 bg-[var(--color-cream)]">
      <div className="w-full max-w-6xl mx-auto">
        <div className="space-y-8">
          {/* Country Badge */}
          <div className="flex items-center gap-3">
            <Icon name="cobertura" size="lg" />
            <span className="text-lg font-bold text-[var(--color-navy)] tracking-tight">
              {country}
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-6xl max-w-3xl">
            {headline}
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
            {subheadline}
          </p>

          {/* Coverage Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl pt-8">
            {/* Coverage */}
            <div className="border-t border-[var(--color-navy)] pt-4">
              <p className="eyebrow !text-[var(--color-ink-2)] mb-2">
                Cobertura
              </p>
              <p className="display-number text-3xl">{coverage}</p>
            </div>

            {/* Speed */}
            <div className="border-t border-[var(--color-navy)] pt-4">
              <p className="eyebrow !text-[var(--color-ink-2)] mb-2">
                Velocidad
              </p>
              <p className="display-number text-3xl">{speed}</p>
            </div>

            {/* Price */}
            <div className="border-t border-[var(--color-navy)] pt-4">
              <p className="eyebrow !text-[var(--color-ink-2)] mb-2">
                Desde
              </p>
              <p className="display-number text-3xl !text-[var(--color-coral)]">USD {priceUSD}</p>
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-4">
            <Link href={`/${locale}/compra?destination=${country.toLowerCase()}`}>
              <Button variant="primary" size="lg">
                Comprar eSIM para {country}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
