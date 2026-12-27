import { cn } from "@/lib/utils";

/**
 * Marcadores y rutas del sistema gráfico V2 (Asset Pack: markers/ y routes/),
 * dibujados en HTML para heredar la tipografía Inter de la página.
 * El lenguaje de viaje aparece solo cuando tiene función (estado, progreso, ruta).
 */

/** Pastilla de estado: ● ONLINE */
export function OnlineMarker({ className, label = "ONLINE" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-2 text-xs font-extrabold tracking-[0.1em] text-[var(--color-navy)]",
        className
      )}
    >
      <span className="h-3 w-3 rounded-full bg-[var(--color-coral)]" aria-hidden />
      {label}
    </span>
  );
}

/** Círculo 34 (coral sólido / negativo navy) */
export function Marker34({
  tone = "coral",
  className,
}: {
  tone?: "coral" | "navy";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-extrabold leading-none",
        tone === "coral" ? "bg-[var(--color-coral)] text-[var(--color-ink)]" : "bg-[var(--color-navy)] text-white",
        className
      )}
      aria-hidden
    >
      34
    </span>
  );
}

/** Ruta origen → 34 → destino (routes/eze-34-mad.svg) */
export function RouteLine({
  from,
  to,
  className,
}: {
  from: string;
  to: string;
  className?: string;
}) {
  return (
    <div
      className={cn("flex w-full items-center gap-4 text-[var(--color-navy)]", className)}
      role="img"
      aria-label={`${from} – ${to}`}
    >
      <span className="route-label text-sm">{from}</span>
      <span className="relative flex h-10 flex-1 items-center">
        <span className="absolute left-0 right-0 h-[3px] rounded-full bg-[var(--color-navy)]" />
        <span className="absolute left-0 h-3 w-3 rounded-full bg-[var(--color-navy)]" />
        <span className="absolute right-0 h-3 w-3 rounded-full bg-[var(--color-navy)]" />
        <Marker34 className="relative mx-auto h-10 w-10 text-sm" />
      </span>
      <span className="route-label text-sm">{to}</span>
    </div>
  );
}

/** Progreso Plan → Datos → Pago (routes/progress-plan-data-pay.svg) */
export function RouteProgress({
  steps,
  current,
  className,
}: {
  steps: string[];
  /** índice 0-based del paso actual */
  current: number;
  className?: string;
}) {
  return (
    <ol
      className={cn("flex w-full items-start", className)}
      aria-label="Progreso"
    >
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center" aria-current={active ? "step" : undefined}>
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-[11px] right-1/2 h-[3px] w-full",
                  i <= current ? "bg-[var(--color-navy)]" : "bg-[var(--color-line)]"
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 flex items-center justify-center rounded-full",
                active
                  ? "h-6 w-6 bg-[var(--color-coral)]"
                  : done
                    ? "h-[18px] w-[18px] mt-[3px] bg-[var(--color-navy)]"
                    : "h-[18px] w-[18px] mt-[3px] border-[3px] border-[var(--color-navy)] bg-[var(--color-cream)]"
              )}
              aria-hidden
            />
            <span
              className={cn(
                "mt-2 text-sm",
                active ? "font-extrabold text-[var(--color-navy)]" : "font-medium text-[var(--color-ink-2)]"
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
