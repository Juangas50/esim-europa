"use client";

import { motion } from "framer-motion";

interface HelpHeroProps {
  title: string;
  subtitle?: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
}

export function HelpHero({
  title,
  subtitle,
  description,
  imageSrc,
  imageAlt,
}: HelpHeroProps) {
  return (
    <div className="w-full bg-[var(--color-cream)] border-b border-[var(--color-line)]">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 lg:min-h-[460px]">
        <div className="px-6 sm:px-10 py-12 sm:py-16 flex flex-col justify-center order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {subtitle && <p className="eyebrow mb-4">{subtitle}</p>}
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--color-navy)] leading-tight mb-5">
              {title}
            </h1>
            {description && (
              <p className="text-base sm:text-lg text-[var(--color-ink-2)] leading-relaxed max-w-xl">
                {description}
              </p>
            )}
          </motion.div>
        </div>
        <div className="relative h-64 sm:h-80 lg:h-auto order-1 lg:order-2 overflow-hidden lg:my-8 lg:mr-6 lg:rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={imageAlt}
            className="absolute inset-0 w-full h-full object-cover object-[35%_center]"
          />
        </div>
      </div>
    </div>
  );
}
