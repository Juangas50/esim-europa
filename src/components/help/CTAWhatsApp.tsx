"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { WHATSAPP_URL } from "@/config/constants";
import Glyph from "@/components/ui/Glyph";

export function CTAWhatsApp() {
  const tc = useTranslations("help.common");
  return (
    <motion.a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
     
      className="inline-flex items-center justify-center gap-3 bg-[#25D366] text-white font-bold px-8 py-4 rounded-2xl transition-all"
    >
      <span><Glyph e="💬" size={20} /></span>
      {tc("whatsappButton")}
    </motion.a>
  );
}
