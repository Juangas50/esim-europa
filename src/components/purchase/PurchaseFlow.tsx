"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { Check } from "@phosphor-icons/react";
import Logo from "@/components/ui/Logo";
import { RouteProgress } from "@/components/ui/Markers";
import StepPlan from "./StepPlan";
import StepData from "./StepData";
import StepPayment from "./StepPayment";
import { Plan, OrderFormData } from "@/types";
import { analytics } from "@/lib/analytics";
import { trackBeginCheckout, trackAddPaymentInfo } from "@/lib/analytics-ga4";
import { useMetaEvents } from "@/hooks/useMetaEvents";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

interface PurchaseFlowProps {
  plans: Plan[];
  initialPlanId?: string;
  compatibleWith?: string;
}

export default function PurchaseFlow({ plans, initialPlanId, compatibleWith }: PurchaseFlowProps) {
  const t = useTranslations("purchase");
  const locale = useLocale();

  // If the user clicked "Buy plan" on the landing, skip the plan-picker entirely
  const initialPlan = initialPlanId
    ? (plans.find((p) => p.id === initialPlanId) ?? null)
    : null;

  const [step, setStep] = useState<1 | 2 | 3>(initialPlan ? 2 : 1);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(initialPlan);
  const [quantity, setQuantity] = useState(1);
  const [formData, setFormData] = useState<Partial<OrderFormData>>({
    plan_id: initialPlanId,
    quantity: 1,
  });
  const { trackViewContent, trackInitiateCheckout } = useMetaEvents();

  // Fire checkoutStarted when a plan arrives pre-selected from the landing page
  useEffect(() => {
    if (initialPlan) {
      analytics.checkoutStarted(initialPlan);
      // Meta Pixel + CAPI — ViewContent (product) + InitiateCheckout
      trackViewContent({ id: initialPlan.id, name: initialPlan.name, price_usd: initialPlan.price_usd });
      trackInitiateCheckout({ id: initialPlan.id, name: initialPlan.name, price_usd: initialPlan.price_usd }, 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps = [
    { id: 1 as const, label: t("steps.plan") },
    { id: 2 as const, label: t("steps.data") },
    { id: 3 as const, label: t("steps.payment") },
  ];

  const goToStep = (s: 1 | 2 | 3) => setStep(s);

  return (
    <div className="min-h-[100dvh] bg-[var(--color-cream)] pt-6 pb-16 px-4 sm:px-6">
      <div className="max-w-[860px] mx-auto">

        {/* Header */}
        <div className="mb-12">
          <Link href={`/${locale}`} className="inline-flex items-center mb-8" aria-label="RUTA34">
            <Logo variant="primary" className="h-9" />
          </Link>

          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <h1 className="text-4xl sm:text-5xl mb-8">
              {t("title")}
            </h1>

            {compatibleWith && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 flex items-center gap-2 p-4 rounded-md bg-white border border-[var(--color-border)] text-sm font-medium text-[var(--color-navy)]"
              >
                <Check size={16} weight="bold" className="text-[var(--color-success)]" /> Planes disponibles para tu país: {compatibleWith.toUpperCase()}
              </motion.div>
            )}

            {/* Progreso Plan → Datos → Pago */}
            <RouteProgress
              steps={steps.map((x) => x.label)}
              current={step - 1}
              className="max-w-xl"
            />
          </motion.div>
        </div>

        {/* Contenido del step con animación */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          >
            {step === 1 && (
              <StepPlan
                plans={plans}
                initialPlanId={initialPlanId}
                onNext={(plan, qty) => {
                  setSelectedPlan(plan);
                  setQuantity(qty);
                  setFormData((prev) => ({ ...prev, plan_id: plan.id, quantity: qty }));
                  analytics.checkoutStarted(plan);
                  // GA4: begin_checkout
                  trackBeginCheckout({
                    id: plan.id,
                    name: plan.name,
                    price: plan.price_usd,
                  });
                  // Meta Pixel + CAPI — ViewContent (product) + InitiateCheckout
                  trackViewContent({ id: plan.id, name: plan.name, price_usd: plan.price_usd });
                  trackInitiateCheckout({ id: plan.id, name: plan.name, price_usd: plan.price_usd }, qty);
                  goToStep(2);
                }}
              />
            )}
            {step === 2 && selectedPlan && (
              <StepData
                plan={selectedPlan}
                initialData={formData}
                onNext={(data) => {
                  setFormData((prev) => ({ ...prev, ...data }));
                  goToStep(3);
                }}
                onBack={() => goToStep(1)}
              />
            )}
            {step === 3 && selectedPlan && (
              <StepPayment
                plan={selectedPlan}
                formData={formData as OrderFormData}
                onBack={() => goToStep(2)}
              />
            )}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}
