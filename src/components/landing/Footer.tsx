"use client";

import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { InstagramLogo, FacebookLogo } from "@phosphor-icons/react";
import { WHATSAPP_URL, INSTAGRAM_URL, FACEBOOK_URL } from "@/config/constants";
import Logo from "@/components/ui/Logo";
import Glyph from "@/components/ui/Glyph";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Footer() {
  const t = useTranslations("footer");
  const tm = useTranslations("misc");
  const locale = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--color-navy)] text-white py-14 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Top Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 pb-16 border-b border-white/10"
        >

          {/* Brand Section */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo variant="negative" className="h-10 mb-6" />
            <p className="text-white/75 text-sm leading-relaxed mb-6">
              {t("tagline")}
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-coral)] hover:text-white transition-colors"
            >
              {t("support")} →
            </a>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="eyebrow !text-white/70 mb-6">
              {t("company")}
            </h4>
            <ul className="space-y-3">
              {[
                { key: "about", href: `/${locale}/sobre` },
                { key: "howItWorks", href: `/${locale}#como-funciona` },
                { key: "plans", href: `/${locale}#planes` },
                { key: "destinations", href: `/${locale}/destinos` },
                { key: "compatibility", href: `/${locale}/compatibility` },
                { key: "help", href: `/${locale}/help` },
                { key: "faq", href: `/${locale}#faq` },
              ].map(({ key, href }) => (
                <li key={key}>
                  <a
                    href={href}
                    className="text-sm text-white/75 hover:text-[var(--color-coral)] transition-colors"
                  >
                    {t(`links.${key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="eyebrow !text-white/70 mb-6">
              {t("legal")}
            </h4>
            <ul className="space-y-3">
              {[
                { key: "terms", href: `/${locale}/terminos` },
                { key: "privacy", href: `/${locale}/privacidad` },
                { key: "cookies", href: `/${locale}/cookies` },
              ].map(({ key, href }) => (
                <li key={key}>
                  <a
                    href={href}
                    className="text-sm text-white/75 hover:text-[var(--color-coral)] transition-colors"
                  >
                    {t(`links.${key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Additional Info */}
          <div>
            <h4 className="eyebrow !text-white/70 mb-6">
              {t("support")}
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/75 hover:text-white transition-colors"
                >
                  {tm("whatsappHours")}
                </a>
              </li>
              <li>
                <a
                  href={`/${locale}#contact`}
                  className="text-sm text-white/75 hover:text-white transition-colors"
                >
                  {tm("emailSupport")}
                </a>
              </li>
            </ul>
          </div>

        </motion.div>

        {/* Bottom Section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
          className="pt-8 flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-x-8 gap-y-5"
        >
          <p className="text-xs text-white/70 whitespace-nowrap">
            © {year} RUTA34 Telecom. {t("rights")}
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-5">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/75 hover:text-[var(--color-coral)] transition-colors"
              aria-label="Instagram"
            >
              <InstagramLogo size={28} weight="bold" />
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/75 hover:text-[var(--color-coral)] transition-colors"
              aria-label="Facebook"
            >
              <FacebookLogo size={28} weight="bold" />
            </a>
          </div>

          <p className="text-xs text-white/70 whitespace-nowrap">
            {tm("madeWith")}{" "}
            <span className="text-[var(--color-coral)]"><Glyph e="♥" size={20} /></span>
            {" "}{tm("forTravelers")}
          </p>
        </motion.div>

      </div>
    </footer>
  );
}
