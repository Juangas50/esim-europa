import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  /** "red" se mantiene por compatibilidad: ahora es la variante coral (señal). */
  variant?: "red" | "blue" | "dark" | "outline";
  className?: string;
}

export default function Badge({
  children,
  variant = "outline",
  className,
}: BadgeProps) {
  const variants = {
    red: "bg-[var(--color-coral)] text-[var(--color-navy)]",
    blue: "bg-[var(--color-surface-2)] text-[var(--color-navy)]",
    dark: "bg-[var(--color-navy)] text-white",
    outline: "border border-[var(--color-border)] text-[var(--color-ink-2)] bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em]",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
