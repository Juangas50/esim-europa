"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { InstagramLogo, FacebookLogo } from "@phosphor-icons/react";
import { INSTAGRAM_URL, FACEBOOK_URL } from "@/config/constants";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const SOCIALS = [
  {
    name: "Instagram",
    icon: InstagramLogo,
    href: INSTAGRAM_URL,
  },
  {
    name: "Facebook",
    icon: FacebookLogo,
    href: FACEBOOK_URL,
  },
] as const;

export default function SocialLinks() {
  const tm = useTranslations("misc");
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="py-8 md:py-10 px-4 sm:px-6 bg-[var(--color-cream)] border-t border-[var(--color-border)]"
    >
      <div className="max-w-7xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="flex flex-col sm:flex-row items-center justify-between gap-8"
        >

          <div>
            <p className="text-sm font-bold text-[var(--color-navy)] mb-2">
              {tm("followUs")}
            </p>
            <p className="text-xs text-[var(--color-ink-2)]">
              {tm("followSub")}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {SOCIALS.map(({ name, icon: Icon, href }) => (
              <motion.a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="w-10 h-10 rounded-md border border-[var(--color-border)] bg-white flex items-center justify-center text-[var(--color-navy)] hover:text-[var(--color-coral)] transition-colors"
                title={name}
              >
                <Icon size={20} weight="fill" />
              </motion.a>
            ))}
          </div>

        </motion.div>

      </div>
    </motion.section>
  );
}
