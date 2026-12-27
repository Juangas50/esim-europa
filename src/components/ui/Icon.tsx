import React from "react";

/**
 * Iconografía oficial RUTA34 V2 (Asset Pack → public/brand/icons).
 * Trazo navy + punto coral como señal. No crear iconos nuevos sin aprobar.
 */
export type BrandIconName =
  | "europa"
  | "espana"
  | "soporte"
  | "duracion"
  | "datos"
  | "pago"
  | "cobertura"
  | "llamadas"
  | "5g"
  | "compatibilidad"
  | "esim"
  | "qr"
  | "numero-plus34";

interface IconProps {
  name: BrandIconName;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  /** Texto alternativo; vacío = decorativo. */
  alt?: string;
}

const SIZE_MAP = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
  xl: "w-12 h-12",
};

export default function Icon({
  name,
  size = "md",
  className = "",
  alt = "",
}: IconProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/icons/${name}.svg`}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={`${SIZE_MAP[size]} shrink-0 ${className}`}
    />
  );
}
