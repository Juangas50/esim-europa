"use client";

import { useEffect } from "react";
import Logo from "@/components/ui/Logo";
import Glyph from "@/components/ui/Glyph";

export default function MaintenanceBanner() {
  const isMaintenanceMode = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

  useEffect(() => {
    if (isMaintenanceMode) {
      // Bloquea scroll y interacciones
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, [isMaintenanceMode]);

  if (!isMaintenanceMode) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
      <div className="max-w-md text-center">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-12">
          {/* Logo */}
          <div className="mb-6">
            <Logo variant="symbol" className="h-16 mx-auto" />
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-extrabold text-[#1B2F4E] mb-3">
            ¡Muy pronto!
          </h1>

          {/* Description */}
          <p className="text-[var(--color-ink-2)] leading-relaxed mb-8">
            Estamos preparando todo para que compres tu eSIM de forma segura. Volvemos este fin de semana.
          </p>

          {/* Emoji */}
          <div className="text-5xl mb-6"><Glyph e="⚡" size={20} /></div>

          {/* Sleep message */}
          <p className="text-sm text-[var(--color-ink-2)] italic">
            (Volvemos en breve)
          </p>
        </div>
      </div>
    </div>
  );
}
