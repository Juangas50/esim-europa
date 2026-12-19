"use client";

import { useTranslations } from "next-intl";
import FlagIcon from "@/components/ui/FlagIcon";

type Row = { code: string; key: string; basico: number; plus: number; total: number; max: number; premium: number };

const DESTINATIONS: ReadonlyArray<Row> = [
  { code: "AR", key: "arFixed", basico: 200, plus: 400, total: 500, max: 550, premium: 600 },
  { code: "AR", key: "arMobile", basico: 50, plus: 75, total: 100, max: 150, premium: 200 },
  { code: "BR", key: "br", basico: 500, plus: 2000, total: 3000, max: 3000, premium: 3000 },
  { code: "UY", key: "uyFixed", basico: 200, plus: 300, total: 400, max: 450, premium: 500 },
  { code: "UY", key: "uyMobile", basico: 50, plus: 75, total: 100, max: 150, premium: 200 },
  { code: "PY", key: "py", basico: 200, plus: 300, total: 400, max: 450, premium: 500 },
  { code: "CL", key: "cl", basico: 200, plus: 400, total: 500, max: 550, premium: 600 },
];

const PLAN_NAMES = ["Básico", "Plus", "Total", "Max", "Premium"] as const;

export default function InternationalCallsTable() {
  const t = useTranslations("faq.calls");
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <caption className="sr-only">{t("tableTitle")}</caption>
        <thead>
          <tr className="bg-[var(--color-navy)] text-white">
            <th scope="col" className="p-3 text-left font-bold">{t("destination")}</th>
            {PLAN_NAMES.map((name) => (
              <th scope="col" key={name} className="p-3 text-center font-bold">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DESTINATIONS.map((dest, idx) => (
            <tr
              key={`${dest.key}-${idx}`}
              className={`border-b border-[var(--color-border)] ${
                idx % 2 === 0 ? "bg-white" : "bg-[var(--color-cream)]"
              }`}
            >
              <th scope="row" className="p-3 text-left font-semibold text-[var(--color-navy)] whitespace-nowrap">
                <FlagIcon code={dest.code} size="md" className="mr-2" />
                {t(`names.${dest.key}`)}
              </th>
              {[dest.basico, dest.plus, dest.total, dest.max, dest.premium].map((minutes, i) => (
                <td key={PLAN_NAMES[i]} className="p-3 text-center">
                  <span className="inline-flex items-center justify-center px-2 py-1 rounded-sm bg-[var(--color-surface-2)] text-[var(--color-navy)] font-bold">
                    {minutes}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
