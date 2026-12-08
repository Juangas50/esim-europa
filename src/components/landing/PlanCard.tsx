'use client'

import { motion } from 'framer-motion'
import { Info, ArrowRight, CheckCircle } from '@phosphor-icons/react'
import { useTranslations, useLocale } from 'next-intl'
import Icon from '@/components/ui/Icon'
import PremiumTooltip from '@/components/ui/PremiumTooltip'
import FlagIcon from '@/components/ui/FlagIcon'
import { formatUSD } from '@/lib/utils'
import { analytics } from '@/lib/analytics'
import { trackSelectPlan } from '@/lib/analytics-ga4'
import { useMetaEvents } from '@/hooks/useMetaEvents'
import type { Plan } from '@/types'

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

export default function PlanCard({
  plan,
  index,
  isPopular,
}: {
  plan: Plan
  index: number
  isPopular: boolean
}) {
  const t = useTranslations('plans')
  const locale = useLocale()
  const { trackAddToCart } = useMetaEvents()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: EASE_OUT }}
      className={`relative flex flex-col h-full w-full rounded-lg p-5 lg:p-6 bg-white ${
        isPopular
          ? 'border-2 border-[var(--color-coral)]'
          : 'border border-[var(--color-border)]'
      }`}
    >
      {/* Etiqueta de plan destacado (solo si el plan viene marcado is_popular) */}
      {isPopular && (
        <span className="absolute -top-3 left-5 rounded-sm bg-[var(--color-coral)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] whitespace-nowrap">
          {t('mostChosen')}
        </span>
      )}

      {/* Plan Name */}
      <p className="eyebrow !text-[var(--color-ink-2)] mb-4">{plan.name}</p>

      {/* Dato principal — los números son material gráfico */}
      <div>
        <div className="flex items-baseline gap-2">
          <span className="display-number text-6xl lg:text-[64px]">{plan.data_gb}</span>
          <span className="text-xl font-extrabold text-[var(--color-navy)]">GB</span>
        </div>
        <p className="route-label text-[var(--color-ink-2)] mt-2">{t('spain')}</p>
      </div>

      {/* Línea de jerarquía */}
      <div className="my-4 h-px bg-[var(--color-navy)]" />

      {/* EUROPA Block (if eu_data_gb exists) — Prominent */}
      <div className="flex-1 mb-3">
        {plan.eu_data_gb && (
          <div className="flex items-start gap-3">
            <Icon name="europa" size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <p className="text-[15px] font-bold text-[var(--color-navy)] leading-tight">
                  {t('gbInEurope', { gb: plan.eu_data_gb })}
                </p>
                <PremiumTooltip
                  title={t('euTip.title')}
                  content={
                    <div className="space-y-3 text-sm text-[var(--color-ink)]">
                      <p className="leading-relaxed">
                        {t.rich('euTip.body', {
                          total: plan.data_gb,
                          eu: plan.eu_data_gb,
                          b: (chunks) => <strong>{chunks}</strong>,
                        })}
                      </p>
                      <p className="leading-relaxed font-semibold text-[var(--color-navy)]">
                        {t('euTip.notExtra')}
                      </p>
                      <p className="text-xs text-[var(--color-ink-2)]">
                        {t('euTip.afterRoaming', { eu: plan.eu_data_gb })}
                      </p>
                    </div>
                  }
                  footer={t('euTip.footer')}
                  cta={{
                    label: t('euTip.cta'),
                    onClick: () => {
                      window.location.hash = 'como-funciona'
                    },
                  }}
                  icon="ⓘ"
                >
                  <button
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[var(--color-navy)] hover:text-[var(--color-coral)] transition-colors"
                    aria-label={t('euTip.title')}
                    type="button"
                  >
                    <Info size={10} weight="bold" />
                  </button>
                </PremiumTooltip>
              </div>
              <p className="text-[12px] text-[var(--color-ink-2)] leading-tight">
                {t('includedWithin', { gb: plan.data_gb })}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Prestaciones — solo lo esencial */}
      <div className="space-y-2.5 mb-4 pt-4 border-t border-[var(--color-border)]">
        {/* Calling */}
        <div className="flex items-center gap-3">
          <Icon name="llamadas" size="sm" />
          <span className="text-[13px] font-medium text-[var(--color-ink)] flex-1">
            {t('callsLatam')}
          </span>
          <PremiumTooltip
            title={t('callsTip.title')}
            content={
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-[var(--color-ink)] leading-relaxed mb-3">
                    {t('callsTip.allInclude')}
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-xs text-[var(--color-ink)]">
                      <CheckCircle size={16} weight="fill" className="text-[var(--color-success)] shrink-0" />
                      <span>{t('callsTip.unlimitedSpain')}</span>
                    </li>
                    <li className="flex items-start gap-2 text-xs text-[var(--color-ink)]">
                      <CheckCircle size={16} weight="fill" className="text-[var(--color-success)] shrink-0" />
                      <span>{t('callsTip.intlMinutes')}</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--color-navy)] mb-2">
                    {t('callsTip.featured')}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { code: 'AR', country: 'Argentina' },
                      { code: 'BR', country: 'Brasil' },
                      { code: 'UY', country: 'Uruguay' },
                      { code: 'CL', country: 'Chile' },
                      { code: 'PY', country: 'Paraguay' },
                    ].map((item) => (
                      <div
                        key={item.country}
                        className="flex items-center gap-1.5 text-xs text-[var(--color-ink)]"
                      >
                        <FlagIcon code={item.code} size="sm" />
                        <span>{item.country}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            }
            footer={t('callsTip.footer')}
            cta={{
              label: t('callsTip.cta'),
              onClick: () => {
                window.location.hash = 'faq-international_calls'
              },
            }}
            icon="ⓘ"
          >
            <button className="flex-shrink-0 hover:opacity-70 transition-opacity">
              <Info size={14} weight="bold" className="text-[var(--color-coral)]" />
            </button>
          </PremiumTooltip>
        </div>

        {/* Duration */}
        {plan.duration_days && (
          <div className="flex items-center gap-3">
            <Icon name="duracion" size="sm" />
            <span className="text-[13px] font-medium text-[var(--color-ink)]">
              {t('days', { days: plan.duration_days })}
            </span>
          </div>
        )}
      </div>

      {/* Precio */}
      <div className="mb-4 mt-auto pt-4 border-t border-[var(--color-border)]">
        <p className="display-number text-4xl lg:text-[40px] !text-[var(--color-coral)] mb-1">
          {formatUSD(plan.price_usd)}
        </p>
        <p className="route-label text-[var(--color-ink-2)]">
          {t('perDays', { days: plan.duration_days })}
        </p>
      </div>

      {/* CTA Button */}
      <a
        href={`/${locale}/compra?plan=${plan.id}`}
        onClick={() => {
          analytics.planSelected(plan)
          trackSelectPlan({
            id: plan.id,
            name: plan.name,
            price: plan.price_usd,
            size: plan.size,
          })
          trackAddToCart({ id: plan.id, name: plan.name, price_usd: plan.price_usd })
        }}
        className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-md font-bold uppercase tracking-[0.06em] text-[13px] text-center transition-colors motion-safe:active:scale-[0.98] ${
          isPopular
            ? 'bg-[var(--color-coral)] text-[var(--color-ink)] hover:bg-[var(--color-coral-hover)]'
            : 'border border-[var(--color-navy)] text-[var(--color-ink)] hover:bg-[var(--color-navy)] hover:text-white'
        }`}
      >
        {t('buyPlan')} <ArrowRight size={14} weight="bold" />
      </a>
    </motion.div>
  )
}
