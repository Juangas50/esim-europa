import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

/** Superficie V2: borde fino, radio contenido, sin sombra. Usar solo si espacio,
 *  tipografía o una línea no resuelven la jerarquía. */
export default function Card({ children, className, hover = false }: CardProps) {
  return (
    <div
      className={cn(
        "bg-white border border-[var(--color-border)] rounded-lg p-6",
        hover && "transition-colors duration-200 hover:border-[var(--color-navy)]",
        className
      )}
    >
      {children}
    </div>
  );
}
