"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Glyph from "@/components/ui/Glyph";

interface HelpCardProps {
  title: string;
  description: string;
  href: string;
  icon?: string;
}

export function HelpCard({
  title,
  description,
  href,
  icon,
}: HelpCardProps) {
  const locale = useLocale();
  const tc = useTranslations("help.common");

  return (
    <motion.div
     
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Link href={`/${locale}${href}`}>
        <div className="h-full p-8 sm:p-10 bg-white border border-[var(--color-line)] rounded-3xl transition-all cursor-pointer">
          {icon && (
            <div className="mb-6 text-[var(--color-coral)]">
              <Glyph e={icon} size={36} />
            </div>
          )}
          <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-2">
            {title}
          </h3>
          <p className="text-[var(--color-ink-2)] leading-relaxed">
            {description}
          </p>
          <div className="mt-6 flex items-center gap-2 text-[var(--color-navy)] underline underline-offset-4 font-semibold">
            {tc("go")}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
