"use client";

import { useState, useRef, useEffect, useLayoutEffect, useCallback, useId } from "react";
import { createPortal } from "react-dom";

interface PremiumTooltipProps {
  title: string;
  content: React.ReactNode;
  footer?: string;
  cta?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export default function PremiumTooltip({
  title,
  content,
  footer,
  cta,
  icon = "ⓘ",
  children,
}: PremiumTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  // Posición en coordenadas de viewport (portal + fixed): no la recorta ningún
  // overflow de las tarjetas y nunca se sale de la pantalla. Se coloca arriba
  // del disparador y se invierte hacia abajo si no hay espacio.
  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const tip = tooltipRef.current;
    if (!trigger || !tip) return;
    const margin = 8;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(380, window.innerWidth - margin * 2);
    const height = tip.offsetHeight;
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - width / 2, margin),
      window.innerWidth - width - margin
    );
    const above = rect.top - height - margin >= margin;
    const top = above
      ? rect.top - height - margin
      : Math.min(rect.bottom + margin, Math.max(margin, window.innerHeight - height - margin));
    setPos({ top, left, width });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, updatePosition]);

  // Close tooltip when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Keyboard support
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen]);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center w-6 h-6 text-sm font-bold text-[var(--color-navy)] hover:text-[var(--color-ink-2)] transition-colors cursor-help rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-navy)]"
        aria-label={title}
        aria-expanded={isOpen}
        aria-describedby={isOpen ? tooltipId : undefined}
        type="button"
      >
        {icon}
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="fixed z-[1000] p-5 rounded-lg bg-[var(--color-cream)] border border-[var(--color-line)] max-h-[calc(100vh-16px)] overflow-y-auto"
            style={{
              top: pos?.top ?? 0,
              left: pos?.left ?? 0,
              width: pos?.width ?? "min(380px, calc(100vw - 16px))",
              visibility: isOpen && pos ? "visible" : "hidden",
              boxShadow: "0 4px 12px rgba(27, 47, 78, 0.10)",
            }}
          >
            {/* Title */}
            <div className="mb-4">
              <h3 className="text-sm font-extrabold text-[var(--color-navy)]">
                {title}
              </h3>
            </div>

            {/* Content */}
            <div className="mb-4 space-y-3">
              {typeof content === "string" ? (
                <p className="text-xs text-[var(--color-ink)] leading-relaxed">
                  {content}
                </p>
              ) : (
                content
              )}
            </div>

            {/* Footer */}
            {footer && (
              <div className="mb-4 p-3 rounded-lg bg-[var(--color-cream)]/50 border border-[var(--color-border)]/50">
                <p className="text-xs text-[var(--color-ink-2)]">{footer}</p>
              </div>
            )}

            {/* CTA */}
            {cta && cta.href && (
              <a
                href={cta.href}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-navy)] underline underline-offset-4 hover:text-[var(--color-ink-2)] transition-colors group"
              >
                {cta.label}
                <span className="group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </a>
            )}
            {cta && cta.onClick && (
              <button
                onClick={cta.onClick}
                type="button"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-navy)] underline underline-offset-4 hover:text-[var(--color-ink-2)] transition-colors group cursor-pointer"
              >
                {cta.label}
                <span className="group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
