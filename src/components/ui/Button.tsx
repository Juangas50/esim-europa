"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

/**
 * Botón V2 — coral = acción principal (una por pantalla), navy = secundaria.
 * Radio contenido, etiqueta en mayúsculas, sin sombras.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth = false,
      children,
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-bold uppercase tracking-[0.06em] rounded-md transition-colors select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

    const press = "motion-safe:active:scale-[0.98] motion-reduce:active:scale-100";

    const variants = {
      primary:
        "bg-[var(--color-coral)] text-[var(--color-navy)] hover:bg-[var(--color-coral-hover)]",
      secondary:
        "bg-[var(--color-navy)] text-white hover:bg-[var(--color-navy-hover)]",
      outline:
        "border border-[var(--color-navy)] text-[var(--color-navy)] hover:bg-[var(--color-navy)] hover:text-white bg-transparent",
      ghost:
        "text-[var(--color-navy)] hover:bg-[var(--color-navy)]/6",
    };

    const sizes = {
      sm: "text-xs px-4 py-2",
      md: "text-[13px] px-5 py-3",
      lg: "text-sm px-7 py-4",
    };

    return (
      <button
        ref={ref}
        className={cn(
          base,
          press,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
