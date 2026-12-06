"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { WhatsappLogo, EnvelopeSimple, Phone, WarningCircle, CheckCircle } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { WHATSAPP_NUMBER } from "@/config/constants";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const CONTACTS = [
  {
    icon: WhatsappLogo,
    label: "WhatsApp",
    value: `+${WHATSAPP_NUMBER}`,
    href: `https://wa.me/${WHATSAPP_NUMBER}`,
    color: "text-[var(--color-success)]",
  },
  {
    icon: EnvelopeSimple,
    label: "Email",
    value: "contacto@esimruta34.com",
    href: "mailto:contacto@esimruta34.com",
    color: "text-[var(--color-navy)]",
  },
  {
    icon: Phone,
    label: "phone",
    value: "hours",
    href: `tel:+${WHATSAPP_NUMBER}`,
    color: "text-[var(--color-navy)]",
  },
] as const;

const makeSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(2, t("form.errName")),
    email: z.email(t("form.errEmail")),
    message: z.string().min(10, t("form.errMessage")),
    website: z.string().max(0).optional(), // honeypot — invisible para personas
  });

type FormValues = z.infer<ReturnType<typeof makeSchema>>;

const inputClass =
  "w-full rounded-md border border-[var(--color-border)] bg-white px-4 py-3 text-base text-[var(--color-navy)] placeholder:text-[var(--color-ink-2)] focus:outline-none focus:border-[var(--color-coral)] focus:ring-2 focus:ring-[var(--color-coral)]/20 transition-all duration-150";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1.5 text-xs text-[var(--color-error)] mt-1.5">
      <WarningCircle size={14} weight="fill" className="flex-shrink-0" />
      {message}
    </p>
  );
}

function ContactForm() {
  const t = useTranslations("contact");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(makeSchema(t)),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  const onSubmit = async (data: FormValues) => {
    setStatus("idle");
    setServerError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(json.error ?? t("form.errSend"));
        setStatus("error");
        return;
      }
      setStatus("success");
      reset();
    } catch {
      setServerError(t("form.errSendWa"));
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-center text-center gap-2 py-6">
        <CheckCircle size={40} weight="fill" className="text-[var(--color-success)]" />
        <p className="font-semibold text-[var(--color-navy)]">{t("form.sentTitle")}</p>
        <p className="text-sm text-[var(--color-ink-2)]">
          {t("form.sentBody")}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-sm text-[var(--color-navy)] font-bold mt-2 underline decoration-[var(--color-coral)] decoration-2 underline-offset-4"
        >
          {t("form.sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-xl mx-auto" noValidate>
      {/* Honeypot — oculto para humanos, los bots lo suelen completar */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("website")}
      />

      <div className="mb-4">
        <label htmlFor="contact-name" className="block text-sm font-bold text-[var(--color-navy)] mb-2">{t("form.name")}</label>
        <input id="contact-name" type="text" className={inputClass} placeholder={t("form.namePh")} {...register("name")} />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="mb-4">
        <label htmlFor="contact-email" className="block text-sm font-bold text-[var(--color-navy)] mb-2">Email</label>
        <input id="contact-email" type="email" className={inputClass} placeholder="tu@email.com" {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="mb-4">
        <label htmlFor="contact-message" className="block text-sm font-bold text-[var(--color-navy)] mb-2">{t("form.message")}</label>
        <textarea
          id="contact-message"
          rows={4}
          className={inputClass}
          placeholder={t("form.messagePh")}
          {...register("message")}
        />
        <FieldError message={errors.message?.message} />
      </div>

      {status === "error" && (
        <p className="flex items-center gap-1.5 text-sm text-[var(--color-error)] mb-4">
          <WarningCircle size={16} weight="fill" className="flex-shrink-0" />
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-[var(--color-coral)] text-[var(--color-ink)] font-bold uppercase tracking-[0.06em] text-[13px] py-3.5 hover:bg-[var(--color-coral-hover)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isSubmitting ? t("form.sending") : t("form.send")}
      </button>
    </form>
  );
}

export default function Contact() {
  const t = useTranslations("contact");
  return (
    <section id="contact" className="py-14 md:py-20 px-4 sm:px-6 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mb-10 max-w-2xl"
        >
          <h2 className="mb-3">
            {t("title")}
          </h2>
          <p className="text-lg text-[var(--color-ink-2)]">
            {t("subtitle")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {CONTACTS.map(({ icon: Icon, label, value, href, color }, i) => (
            <motion.a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: EASE_OUT }}
              className="group flex flex-col items-start border-t-2 border-[var(--color-navy)] pt-5 cursor-pointer"
            >
              <Icon size={28} weight="bold" className={`${color} mb-4`} />
              <h3 className="text-base text-[var(--color-navy)] mb-1 group-hover:text-[var(--color-coral)] transition-colors">
                {label === "phone" ? t("phone") : label}
              </h3>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                {value === "hours" ? t("hours") : value}
              </p>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.24, ease: EASE_OUT }}
          className="mt-12 p-6 sm:p-8 rounded-lg bg-white border border-[var(--color-border)]"
        >
          <ContactForm />
        </motion.div>

      </div>
    </section>
  );
}
