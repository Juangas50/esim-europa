import { cn } from "@/lib/utils";

/**
 * Logo RUTA34 V2 — réplica fiel de los SVG master del Asset Pack
 * (public/brand/logo/*.svg): símbolo 34 coral + wordmark navy.
 * Se dibuja inline para que el wordmark use la fuente Inter cargada por la
 * página (un <img> con SVG no hereda las fuentes del documento).
 * No cambiar proporciones ni colores fuera del sistema.
 */

export type LogoVariant =
  | "primary" // símbolo coral + wordmark navy (fondos claros)
  | "negative" // símbolo coral + wordmark blanco (sobre navy)
  | "monochrome-navy" // todo navy (impresión / un solo color)
  | "compact" // símbolo + wordmark reducido
  | "symbol" // solo el 34 en círculo coral
  | "symbol-app"; // 34 en cuadrado redondeado (favicon / app icon)

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  title?: string;
}

const NAVY = "#1B2F4E";
const CORAL = "#F26B4A";
const WHITE = "#FFFFFF";

const FONT = { fontFamily: "var(--font-inter), Inter, Arial, sans-serif" } as const;

export default function Logo({
  variant = "primary",
  className,
  title = "RUTA34",
}: LogoProps) {
  if (variant === "symbol-app") {
    return (
      <svg
        viewBox="20 20 240 240"
        role="img"
        aria-label={title}
        className={cn("h-10 w-auto", className)}
      >
        <rect x="20" y="20" width="240" height="240" rx="56" fill={CORAL} />
        <text x="140" y="174" textAnchor="middle" fontSize="100" fontWeight="800" fill={WHITE} style={FONT}>
          34
        </text>
      </svg>
    );
  }

  if (variant === "symbol") {
    return (
      <svg
        viewBox="28 28 224 224"
        role="img"
        aria-label={title}
        className={cn("h-10 w-auto", className)}
      >
        <circle cx="140" cy="140" r="112" fill={CORAL} />
        <text x="140" y="173" textAnchor="middle" fontSize="100" fontWeight="800" fill={WHITE} style={FONT}>
          34
        </text>
      </svg>
    );
  }

  const compact = variant === "compact";
  const symbolFill = variant === "monochrome-navy" ? NAVY : CORAL;
  const wordFill =
    variant === "negative" ? WHITE : NAVY;

  return (
    <svg
      viewBox={compact ? "28 28 520 224" : "28 28 664 224"}
      role="img"
      aria-label={title}
      className={cn("h-10 w-auto", className)}
    >
      <circle cx="140" cy="140" r="112" fill={symbolFill} />
      <text x="140" y="173" textAnchor="middle" fontSize="100" fontWeight="800" fill={WHITE} style={FONT}>
        34
      </text>
      <text
        x={compact ? 280 : 320}
        y="170"
        fontSize={compact ? 66 : 94}
        fontWeight="800"
        fill={wordFill}
        letterSpacing="-2"
        style={FONT}
      >
        RUTA34
      </text>
    </svg>
  );
}
