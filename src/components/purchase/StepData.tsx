"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { useTranslations, useLocale } from "next-intl";
import { ArrowLeft, ArrowRight, WarningCircle, CheckCircle } from "@phosphor-icons/react";
import Button from "@/components/ui/Button";
import PurchaseFAQ from "@/components/purchase/PurchaseFAQ";
import ActivationTimeline from "@/components/purchase/ActivationTimeline";
import ActivationConfirmationModal from "@/components/purchase/ActivationConfirmationModal";
import { Plan, OrderFormData } from "@/types";
import { formatUSD } from "@/lib/utils";
import { analytics } from "@/lib/analytics";
import { useRef } from "react";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

// IP Geolocation mapping (ISO 3166-1 alpha-2 to our COUNTRIES format)
const ISO_TO_COUNTRY_CODE: Record<string, typeof COUNTRIES[number]> = {
  "AR": "AR", "UY": "UY", "CL": "CL", "BR": "BR", "MX": "MX", "CO": "CO",
  "PE": "PE", "VE": "VE", "EC": "EC", "PY": "PY", "BO": "BO",
};

const COUNTRIES = ["AR", "UY", "CL", "BR", "MX", "CO", "PE", "VE", "EC", "PY", "BO", "OTHER"] as const;

const isAdult = (dob: string) => {
  if (!dob) return false;
  const birth = new Date(dob);
  const today = new Date();
  today.setFullYear(today.getFullYear() - 18);
  return birth <= today;
};

const maxDobStr = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().split("T")[0];
};

const isValidActivationDate = (date: string) => {
  if (!date) return false;
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const maxDate = new Date(today);
  maxDate.setFullYear(maxDate.getFullYear() + 1);
  return d >= today && d <= maxDate;
};

const makeSchema = (tv: (key: string) => string) => z.object({
  customer_name: z.string().trim().min(2, tv("err.name")),
  customer_lastname: z.string().trim().min(2, tv("err.lastname")),
  customer_email: z.string().trim().email(tv("err.email")),
  confirm_email: z.string().trim().email(tv("err.confirmEmail")),
  customer_country: z.string().min(1, tv("err.country")),
  customer_passport: z.string().trim().min(5, tv("err.passport")),
  customer_dob: z.string().refine((d) => isAdult(d), {
    message: tv("err.adult"),
  }),
  activation_type: z.enum(["now", "schedule"]),
  activation_date: z.string().optional(),
  device_confirmed: z.boolean().refine((v) => v === true, {
    message: tv("err.device"),
  }),
}).refine((d) => d.customer_email.trim() === d.confirm_email.trim(), {
  message: tv("err.emailMismatch"),
  path: ["confirm_email"],
}).refine((d) => {
  if (d.activation_type === "schedule" && !isValidActivationDate(d.activation_date ?? "")) {
    return false;
  }
  return true;
}, {
  message: tv("err.date"),
  path: ["activation_date"],
});

type FormValues = z.infer<ReturnType<typeof makeSchema>>;

interface StepDataProps {
  plan: Plan;
  initialData: Partial<OrderFormData>;
  onNext: (data: Partial<OrderFormData>) => void;
  onBack: () => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1.5 text-xs text-[var(--color-error)] mt-2.5">
      <WarningCircle size={16} weight="fill" className="flex-shrink-0" />
      {message}
    </p>
  );
}

function Label({ children, required, htmlFor }: { children: React.ReactNode; required?: boolean; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-[var(--color-navy)] mb-2">
      {children}
      {required && <span className="text-[var(--color-error)] ml-0.5" aria-hidden="true">*</span>}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 text-base text-[var(--color-navy)] placeholder:text-[var(--color-ink-2)] focus:outline-none focus:border-[var(--color-coral)] focus:ring-2 focus:ring-[var(--color-coral)]/20 transition-all duration-150";

const DAYS_BEFORE_TRIP_THRESHOLD = 5;
const PLAN_DURATION_DAYS = 28;

const calculateDaysGap = (tripDate: string): number => {
  if (!tripDate) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const trip = new Date(tripDate);
  trip.setHours(0, 0, 0, 0);
  const diffTime = trip.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const getRecommendedActivationType = (tripDate: string): "now" | "schedule" => {
  if (!tripDate) return "now";
  const daysGap = calculateDaysGap(tripDate);
  return daysGap >= DAYS_BEFORE_TRIP_THRESHOLD ? "schedule" : "now";
};

const calculateExpiryDate = (activationDate: string): string => {
  const activation = new Date(activationDate);
  const expiry = new Date(activation);
  expiry.setDate(expiry.getDate() + PLAN_DURATION_DAYS);
  return expiry.toISOString().split("T")[0];
};

export default function StepData({ plan, initialData, onNext, onBack }: StepDataProps) {
  const t = useTranslations("purchase");
  const tCountries = useTranslations("purchase.countries");
  const tv = useTranslations("checkoutForm");
  const locale = useLocale();
  const [attempted, setAttempted] = useState(false);
  const [quantity, setQuantity] = useState(initialData.quantity ?? 1);
  const [substep, setSubstep] = useState(1); // 1: básico, 2: validación, 3: activación
  const [tripDate, setTripDate] = useState<string>(""); // Fecha del viaje (para recomendación)
  const [showCrossRecommendationModal, setShowCrossRecommendationModal] = useState(false); // Modal de confirmación
  const [todayDate, setTodayDate] = useState<string>(""); // Fecha de hoy (inicializada en client side)
  const nameRef = useRef<HTMLInputElement | null>(null);
  const passportRef = useRef<HTMLInputElement | null>(null);
  const dobRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid, touchedFields },
    trigger,
  } = useForm<FormValues>({
    resolver: zodResolver(makeSchema(tv)),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      customer_name: initialData.customer_name ?? "",
      customer_lastname: initialData.customer_lastname ?? "",
      customer_email: initialData.customer_email ?? "",
      confirm_email: "",
      customer_country: initialData.customer_country ?? "",
      customer_passport: "",
      customer_dob: "",
      activation_type: "now", // Will be updated by useEffect when tripDate changes
      activation_date: initialData.activation_date ?? "",
      device_confirmed: initialData.device_confirmed ?? false,
    },
  });

  // Muestra el error si el campo fue tocado o si el usuario ya intentó avanzar.
  const err = (name: keyof FormValues) =>
    touchedFields[name] || attempted ? errors[name]?.message : undefined;

  // Auto-focus en campo con error
  useEffect(() => {
    if (errors.customer_name && nameRef.current) {
      nameRef.current.focus();
    } else if (errors.customer_passport && passportRef.current) {
      passportRef.current.focus();
    } else if (errors.customer_dob && dobRef.current) {
      dobRef.current.focus();
    }
  }, [errors]);

  // Initialize todayDate on mount (client-side only)
  useEffect(() => {
    setTodayDate(new Date().toISOString().split("T")[0]);
  }, []);

  // Fire checkout_step_viewed once when this step mounts
  useEffect(() => {
    analytics.checkoutStepViewed(2, "data", plan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pre-select the recommended activation type when trip date changes
  useEffect(() => {
    if (plan.type === "local" && tripDate && substep === 3) {
      const recommendedType = getRecommendedActivationType(tripDate);
      setValue("activation_type", recommendedType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripDate, substep]);

  // Fire activation recommendation event when trip date and recommendation change
  useEffect(() => {
    if (isLocal && tripDate && substep === 3) {
      const daysGap = calculateDaysGap(tripDate);
      const recommendedType = getRecommendedActivationType(tripDate);
      analytics.activationRecommendationShown(recommendedType, daysGap, plan);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripDate, substep]);

  // Auto-detect country by IP geolocation
  useEffect(() => {
    const detectCountry = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/");
        const data = await response.json();
        const isoCode = data.country_code;
        const countryCode = ISO_TO_COUNTRY_CODE[isoCode];

        // Only auto-fill if user hasn't already set a country
        if (countryCode && !initialData.customer_country) {
          setValue("customer_country", countryCode);
        }
      } catch (err) {
        // Silently fail if geolocation doesn't work
        console.debug("Country geolocation failed:", err);
      }
    };

    detectCountry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Local SIM plans allow scheduling activation date; data-only plans activate on demand
  const isLocal = plan.type === "local";

  const emailMismatchFired = useRef(false);

  const onSubmit = (data: FormValues) => {
    // Si hay error de email mismatch, disparar evento (solo una vez por sesión)
    if (!emailMismatchFired.current && data.customer_email !== data.confirm_email) {
      analytics.emailMismatchError();
      emailMismatchFired.current = true;
    }

    // Fire cross-recommendation event if user chose against recommendation
    if (isLocal && tripDate && data.activation_type) {
      const recommended = getRecommendedActivationType(tripDate);
      if (recommended !== data.activation_type) {
        analytics.activationCrossRecommendationConfirmed(recommended, data.activation_type, plan);
      }
    }

    const finalActivationDate =
      data.activation_type === "schedule" ? (data.activation_date ?? "") : "";
    analytics.checkoutStepCompleted(2, "data", plan);
    onNext({ ...data, activation_date: finalActivationDate, quantity });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-2 space-y-6">
        {/* Step Indicators */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="flex items-center gap-2"
        >
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  substep >= step
                    ? "bg-[var(--color-coral)] text-[var(--color-ink)]"
                    : "bg-[var(--color-cream)] text-[var(--color-ink-2)]"
                }`}
              >
                {step}
              </div>
              {step < 3 && (
                <div
                  className={`w-8 h-0.5 transition-all ${
                    substep > step ? "bg-[var(--color-coral)]" : "bg-[var(--color-border)]"
                  }`}
                />
              )}
            </div>
          ))}
        </motion.div>

        {/* SUBSTEP 1: Cliente Básico */}
        {substep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-[var(--color-navy)] mb-1">Tu información básica</h3>
              <p className="text-base text-[var(--color-ink)]">Necesitamos esto para enviarte los QR</p>
            </div>

            <div className="rounded-2xl bg-white border border-[var(--color-border)] p-6">
              <p className="text-sm font-bold text-[var(--color-navy)] mb-4">¿Cuántas eSIM necesitás?</p>
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setQuantity(n);
                      if (n !== quantity) analytics.quantitySelected(n, plan);
                    }}
                    className={`w-11 h-11 rounded-lg font-extrabold text-sm transition-all duration-150 ${
                      quantity === n
                        ? "bg-[var(--color-coral)] text-[var(--color-ink)]"
                        : "bg-[var(--color-cream)] text-[var(--color-ink)] hover:bg-[var(--color-coral)]/10 hover:text-[var(--color-coral)]"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {quantity > 1 && (
                <p className="text-xs text-[var(--color-ink-2)] mt-3">
                  Cada eSIM llega al mismo email con su propio código QR.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label required htmlFor="f-customer_name">{t("form.name")}</Label>
                <input
                  id="f-customer_name"
                  aria-invalid={!!err("customer_name")}
                  aria-required="true"
                  {...register("customer_name")}
                  className={inputClass}
                  placeholder={tv("phName")}
                  autoComplete="given-name"
                />
                <FieldError message={err("customer_name")} />
              </div>
              <div>
                <Label required htmlFor="f-customer_lastname">{t("form.lastname")}</Label>
                <input
                  id="f-customer_lastname"
                  aria-invalid={!!err("customer_lastname")}
                  aria-required="true"
                  {...register("customer_lastname")}
                  className={inputClass}
                  placeholder={tv("phLastname")}
                  autoComplete="family-name"
                />
                <FieldError message={err("customer_lastname")} />
              </div>
            </div>

            <div>
              <Label required htmlFor="f-customer_email">{t("form.email")}</Label>
              <input
                id="f-customer_email"
                  aria-invalid={!!err("customer_email")}
                  aria-required="true"
                  {...register("customer_email")}
                type="email"
                className={inputClass}
                placeholder={tv("phEmail")}
                autoComplete="email"
              />
              <FieldError message={err("customer_email")} />
            </div>

            <div>
              <Label required htmlFor="f-confirm_email">{tv("confirmEmail")}</Label>
              <input
                id="f-confirm_email"
                  aria-invalid={!!err("confirm_email")}
                  aria-required="true"
                  {...register("confirm_email")}
                type="email"
                className={inputClass}
                placeholder={tv("phEmail")}
                autoComplete="off"
                onPaste={(e) => e.preventDefault()}
              />
              <FieldError message={err("confirm_email")} />
              <p className="text-xs text-[var(--color-ink-2)] mt-1.5">
                {tv("emailHint")}
              </p>
            </div>

            <div className="flex gap-3 pt-6">
              <motion.button
                type="button"
                onClick={onBack}
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-navy)] px-4 py-3 rounded-xl hover:bg-[var(--color-cream)] transition-colors"
              >
                <ArrowLeft size={16} weight="bold" />
                {t("form.back")}
              </motion.button>
              <motion.button
                type="button"
                onClick={async () => {
                  setAttempted(true);
                  const valid = await trigger(["customer_name", "customer_lastname", "customer_email", "confirm_email"]);
                  if (valid) setSubstep(2);
                }}
               
                whileTap={{ scale: 0.98 }}
                className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--color-ink)] bg-[var(--color-coral)] hover:bg-[var(--color-coral)]/90 px-4 py-3 rounded-xl transition-all"
              >
                {tv("continue")}
                <ArrowRight size={16} weight="bold" />
              </motion.button>
            </div>
          </div>
        )}

        {/* SUBSTEP 2: Validación (Documentos) */}
        {substep === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-[var(--color-navy)] mb-1">{tv("identityTitle")}</h3>
              <p className="text-base text-[var(--color-ink)]">{tv("identitySub")}</p>
            </div>

            <div>
              <Label required htmlFor="f-customer_country">{t("form.country")}</Label>
              <select id="f-customer_country"
                  aria-invalid={!!err("customer_country")}
                  aria-required="true"
                  {...register("customer_country")} className={inputClass}>
                <option value="">{tv("selectCountry")}</option>
                {COUNTRIES.map((code) => (
                  <option key={code} value={code}>
                    {tCountries(code)}
                  </option>
                ))}
              </select>
              <FieldError message={err("customer_country")} />
            </div>

            <div>
              <Label required htmlFor="f-customer_passport">{tv("passport")}</Label>
              <input
                id="f-customer_passport"
                  aria-invalid={!!err("customer_passport")}
                  aria-required="true"
                  {...register("customer_passport")}
                className={inputClass}
                placeholder="ABC123456"
                autoComplete="off"
              />
              <FieldError message={err("customer_passport")} />
            </div>

            <div>
              <Label required htmlFor="f-customer_dob">{tv("dob")}</Label>
              <input
                type="date"
                id="f-customer_dob"
                  aria-invalid={!!err("customer_dob")}
                  aria-required="true"
                  {...register("customer_dob")}
                max={maxDobStr()}
                defaultValue={maxDobStr()}
                className={inputClass}
              />
              <p className="text-xs text-[var(--color-ink-2)] mt-1.5">
                {tv("dobHint")}
              </p>
              <FieldError message={err("customer_dob")} />
            </div>

            <div className="flex gap-3 pt-6">
              <motion.button
                type="button"
                onClick={() => setSubstep(1)}
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-navy)] px-4 py-3 rounded-xl hover:bg-[var(--color-cream)] transition-colors"
              >
                <ArrowLeft size={16} weight="bold" />
              </motion.button>
              <motion.button
                type="button"
                onClick={async () => {
                  setAttempted(true);
                  const valid = await trigger(["customer_country", "customer_passport", "customer_dob"]);
                  if (valid) setSubstep(3);
                }}
               
                whileTap={{ scale: 0.98 }}
                className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--color-ink)] bg-[var(--color-coral)] hover:bg-[var(--color-coral)]/90 px-4 py-3 rounded-xl transition-all"
              >
                {tv("continue")}
                <ArrowRight size={16} weight="bold" />
              </motion.button>
            </div>
          </div>
        )}

        {/* SUBSTEP 3: Activación */}
        {substep === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-[var(--color-navy)] mb-1">Cuándo empieza tu plan</h3>
              <p className="text-base text-[var(--color-ink)]">Los 28 días corren desde que te enviamos el QR, no desde que lo instalás</p>
            </div>

            {isLocal && (
              <>
                {/* Step 1: Fecha del viaje */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="rounded-2xl bg-white border border-[var(--color-border)] p-6"
                >
                  <Label required htmlFor="f-trip_date">{tv("tripQuestion")}</Label>
                  <input
                    id="f-trip_date"
                    type="date"
                    value={tripDate}
                    onChange={(e) => {
                      setTripDate(e.target.value);
                      analytics.tripDateEntered(e.target.value, plan);
                    }}
                    className={inputClass}
                    min={todayDate}
                    max={todayDate ? new Date(new Date(todayDate).getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] : ""}
                  />
                  <p className="text-xs text-[var(--color-ink-2)] mt-2">
                    {tv("tripHint")}
                  </p>
                </motion.div>

                {/* Step 2: Recomendación inteligente */}
                {tripDate && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                    className={`rounded-2xl border p-6 ${
                      getRecommendedActivationType(tripDate) === "schedule"
                        ? "bg-[var(--color-success-bg)] border-[var(--color-success)]"
                        : "bg-[var(--color-cream)] border-[var(--color-navy)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {getRecommendedActivationType(tripDate) === "schedule" ? (
                        <CheckCircle size={20} weight="fill" className="text-[var(--color-success)] flex-shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle size={20} weight="fill" className="text-[var(--color-navy)] flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className={`text-sm font-semibold ${
                          getRecommendedActivationType(tripDate) === "schedule"
                            ? "text-[var(--color-success)]"
                            : "text-[var(--color-navy)]"
                        }`}>
                          {getRecommendedActivationType(tripDate) === "schedule"
                            ? tv("recScheduled")
                            : tv("recNow")}
                        </p>
                        <p className="text-sm text-[var(--color-ink)] mt-2">
                          {getRecommendedActivationType(tripDate) === "schedule"
                            ? tv("recScheduledBody", { date: new Date(tripDate + "T00:00:00").toLocaleDateString(locale === "pt" ? "pt-BR" : "es-ES", { month: "long", day: "numeric" }) })
                            : tv("recNowBody")}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Opciones de activación */}
                {tripDate && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                    className="rounded-2xl bg-[var(--color-cream)] border border-[var(--color-coral)]/20 p-6"
                  >
                    <p className="text-sm font-bold text-[var(--color-navy)] mb-4">Elegí tu opción</p>
                    <div className="space-y-3">
                      {/* Opción 1 */}
                      <label
                        className={`flex items-start gap-3 cursor-pointer rounded-xl border-2 p-4 transition-all ${
                          watch("activation_type") === "now"
                            ? "border-[var(--color-coral)] bg-white"
                            : "border-[var(--color-border)] bg-[var(--color-cream)]"
                        } ${getRecommendedActivationType(tripDate) === "now" ? "ring-2 ring-[var(--color-navy)]/30" : ""}`}
                      >
                        <input
                          type="radio"
                          {...register("activation_type")}
                          value="now"
                          onChange={() => {
                            analytics.activationOptionSelected("now", plan);
                          }}
                          className="accent-[var(--color-coral)] w-4 h-4 mt-0.5 shrink-0"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[var(--color-navy)]">
                            {tv("nowTitle")}
                            {getRecommendedActivationType(tripDate) === "now" && (
                              <span className="ml-2 text-xs bg-[var(--color-surface-2)] text-[var(--color-navy)] px-2 py-1 rounded">{tv("recommended")}</span>
                            )}
                          </p>
                          <p className="text-xs text-[var(--color-ink-2)] mt-1">
                            {tv("nowDesc")}
                          </p>
                        </div>
                      </label>

                      {/* Opción 2 */}
                      <label
                        className={`flex items-start gap-3 cursor-pointer rounded-xl border-2 p-4 transition-all ${
                          watch("activation_type") === "schedule"
                            ? "border-[var(--color-coral)] bg-white"
                            : "border-[var(--color-border)] bg-[var(--color-cream)]"
                        } ${getRecommendedActivationType(tripDate) === "schedule" ? "ring-2 ring-[var(--color-success)]/30" : ""}`}
                      >
                        <input
                          type="radio"
                          {...register("activation_type")}
                          value="schedule"
                          onChange={() => {
                            analytics.activationOptionSelected("schedule", plan);
                          }}
                          className="accent-[var(--color-coral)] w-4 h-4 mt-0.5 shrink-0"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-[var(--color-navy)]">
                            {tv("scheduleTitle")}
                            {getRecommendedActivationType(tripDate) === "schedule" && (
                              <span className="ml-2 text-xs bg-[var(--color-success-bg)] text-[var(--color-success)] px-2 py-1 rounded">{tv("recommended")}</span>
                            )}
                          </p>
                          <p className="text-xs text-[var(--color-ink-2)] mt-1">
                            {tv("scheduleDesc")}
                          </p>
                          {watch("activation_type") === "schedule" && (
                            <input
                              type="date"
                              {...register("activation_date")}
                              className={`${inputClass} mt-3`}
                              min={new Date().toISOString().split("T")[0]}
                              max={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]}
                            />
                          )}
                        </div>
                      </label>
                    </div>
                  </motion.div>
                )}

                {/* Timeline visual */}
                {tripDate && watch("activation_type") && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                  >
                    <ActivationTimeline
                      purchaseDate={todayDate}
                      activationDate={
                        watch("activation_type") === "now"
                          ? todayDate
                          : watch("activation_date") || tripDate
                      }
                      expiryDate={calculateExpiryDate(
                        watch("activation_type") === "now"
                          ? todayDate
                          : watch("activation_date") || tripDate
                      )}
                      isRecommended={watch("activation_type") === getRecommendedActivationType(tripDate)}
                    />
                  </motion.div>
                )}

                {/* Error message si activation_date no es válida */}
                {watch("activation_type") === "schedule" && errors.activation_date && (
                  <FieldError message={errors.activation_date.message} />
                )}
              </>
            )}

            {!isLocal && (
              <div className="rounded-2xl bg-[var(--color-cream)] border border-[var(--color-coral)]/20 p-6">
                <p className="text-sm font-semibold text-[var(--color-coral)] mb-3">Cómo funciona DataOnly</p>
                <p className="text-sm text-[var(--color-ink)]">
                  {tv.rich("dataOnlyNote", { b: (c) => <strong>{c}</strong> })}
                </p>
              </div>
            )}

            {/* Device confirmation */}
            <div
              className={`rounded-2xl border p-6 transition-colors duration-150 ${
                errors.device_confirmed ? "bg-[var(--color-error-bg)] border-[var(--color-error)]/30" : "bg-[var(--color-cream)] border-[var(--color-border)]"
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("device_confirmed")}
                  className="accent-[var(--color-coral)] w-4 h-4 mt-0.5 shrink-0"
                />
                <span className="text-sm text-[var(--color-ink)] leading-snug">
                  {tv("deviceConfirm")}{" "}
                  <a href={`/${locale}/compatibility`} target="_blank" rel="noopener noreferrer" className="text-[var(--color-coral)] font-semibold hover:underline">
                    {tv("deviceLink")}
                  </a>
                </span>
              </label>
              <FieldError message={err("device_confirmed")} />
            </div>

            {/* FAQ inline */}
            <PurchaseFAQ />

            <div className="flex gap-3 pt-6">
              <motion.button
                type="button"
                onClick={() => setSubstep(2)}
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-navy)] px-4 py-3 rounded-xl hover:bg-[var(--color-cream)] transition-colors"
              >
                <ArrowLeft size={16} weight="bold" />
              </motion.button>
              <Button
                type="button"
                onClick={() => {
                  if (isLocal && tripDate && watch("activation_type")) {
                    const recommended = getRecommendedActivationType(tripDate);
                    const chosen = watch("activation_type");
                    if (recommended !== chosen) {
                      setShowCrossRecommendationModal(true);
                    } else {
                      handleSubmit(onSubmit)();
                    }
                  } else {
                    handleSubmit(onSubmit)();
                  }
                }}
                variant="primary"
                size="lg"
                className="flex-1 flex items-center justify-center gap-2"
              >
                {t("form.next")}
                <ArrowRight size={16} weight="bold" />
              </Button>
            </div>

            {/* Modal de confirmación */}
            <ActivationConfirmationModal
              isOpen={showCrossRecommendationModal}
              activationDate={watch("activation_date") || tripDate}
              recommendedType={getRecommendedActivationType(tripDate)}
              chosenType={watch("activation_type")}
              onConfirm={() => {
                setShowCrossRecommendationModal(false);
                handleSubmit(onSubmit)();
              }}
              onCancel={() => setShowCrossRecommendationModal(false)}
            />
          </div>
        )}
      </form>

      {/* Resumen del plan */}
      <div className="lg:col-span-1">
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="sticky top-6 rounded-2xl bg-white border border-[var(--color-border)] p-6 shadow-sm"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-ink-2)] mb-6">
            {t("summary")}
          </p>
          <div className="border-b border-[var(--color-border)] pb-6 mb-6">
            <p className="font-extrabold text-xl text-[var(--color-navy)]">{plan.name}</p>
            <p className="text-sm text-[var(--color-ink-2)] mt-1">{plan.data_gb} GB · {plan.duration_days} días</p>
          </div>
          {quantity > 1 && (
            <div className="flex justify-between text-sm text-[var(--color-ink-2)] mb-2">
              <span>{quantity} × {formatUSD(plan.price_usd)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline mb-1">
            <span className="font-semibold text-[var(--color-ink)]">Total</span>
            <span className="text-4xl font-extrabold text-[var(--color-navy)]">{formatUSD(plan.price_usd * quantity)}</span>
          </div>
          <p className="text-xs text-[var(--color-ink-2)] text-right">USD · pago único</p>
        </motion.div>
      </div>
    </div>
  );
}
