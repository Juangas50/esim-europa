"use client";

import Glyph from "@/components/ui/Glyph";
import Logo from "@/components/ui/Logo";
import {
  HelpHero,
  Breadcrumb,
  FAQAccordion,
  BottomHelpBanner,
} from "@/components/help";
import { motion } from "framer-motion";
import { WHATSAPP_URL } from "@/config/constants";

export default function FAQPage() {
  const breadcrumbItems = [
    { label: "Centro de Ayuda", href: "/help" },
    { label: "Preguntas frecuentes" },
  ];

  const faqItems = [
    {
      id: "what-esim",
      question: "¿Qué es una eSIM?",
      answer:
        "Una eSIM (SIM electrónica) es una tarjeta SIM digital integrada en tu teléfono. No es un chip físico, sino un perfil descargable que funciona igual que una tarjeta SIM tradicional. Es perfecto para viajeros porque puedes cambiar de operador sin necesidad de cambiar físicamente la tarjeta.",
    },
    {
      id: "compatibility",
      question: "¿Mi teléfono es compatible?",
      answer:
        "Los teléfonos compatibles incluyen: iPhone XS, XS Max, XR y posteriores; Samsung Galaxy S20 y posteriores; Google Pixel 3 y posteriores; y muchos otros modelos de 2018 en adelante. Verifica el manual de tu teléfono o la configuración para asegurarte de que soporta eSIM.",
    },
    {
      id: "keep-number",
      question: "¿Puedo mantener mi número actual?",
      answer:
        "Sí. Tu número original en la tarjeta SIM física permanecerá activo. La eSIM te proporciona un nuevo número de teléfono para usar en tu destino. Puedes mantener ambos activos simultáneamente si lo deseas.",
    },
    {
      id: "data-usage",
      question: "¿Cómo se cuenta mi uso de datos?",
      answer:
        "Tu consumo de datos se cuenta desde el servidor de RUTA34. Cuando activas la eSIM, comienza a contarse el uso. Puedes ver tu consumo en tiempo real desde tu cuenta de usuario. Si alcanzas el límite de tu plan, se desactivará automáticamente.",
    },
    {
      id: "multiple-esims",
      question: "¿Puedo tener múltiples eSIMs?",
      answer:
        "Sí, puedes instalar múltiples eSIMs en tu teléfono. La mayoría de teléfonos permite tener hasta 2 eSIMs simultáneamente. Puedes cambiar entre ellas fácilmente desde Configuración.",
    },
    {
      id: "delete-esim",
      question: "¿Puedo eliminar mi eSIM?",
      answer:
        "Sí, puedes eliminar tu eSIM en cualquier momento desde Configuración. Si la eliminas accidentalmente antes de usarla, simplemente solicita un nuevo código QR. Si ya fue usada, no podrás recuperarla.",
    },
    {
      id: "airplane-mode",
      question: "¿Qué pasa con el Modo Avión?",
      answer:
        "Cuando activas Modo Avión, tu eSIM (como todas las conexiones) se desactivará. Es seguro y recomendado durante los vuelos. Una vez que aterrices y desactives Modo Avión, tu eSIM reconectará automáticamente.",
    },
    {
      id: "roaming",
      question: "¿Necesito activar Roaming Internacional?",
      answer:
        "No. Con RUTA34, tu eSIM funciona como una tarjeta local en tu destino. No necesitas roaming internacional. De hecho, te recomendamos que desactives el roaming de tu plan local para evitar cargos inesperados.",
    },
    {
      id: "calls-sms",
      question: "¿Mi plan incluye llamadas y SMS?",
      answer:
        "Depende del plan que compres. Algunos planes incluyen solo datos, mientras que otros incluyen un número de teléfono con minutos y SMS incluidos. Verifica los detalles de tu plan al comprar.",
    },
    {
      id: "validity",
      question: "¿Cuánto tiempo es válido mi plan?",
      answer:
        "La validez depende del plan específico que compres. Puedes ver la duración exacta en la descripción del plan. Algunos planes duran 7 días, otros 30 días o más. La validez comienza cuando activas tu eSIM.",
    },
    {
      id: "shared-plan",
      question: "¿Puedo compartir datos con otro teléfono?",
      answer:
        "No directamente. Tu eSIM es específica de tu teléfono. Sin embargo, puedes usar tu teléfono como punto de acceso WiFi (tethering) para compartir datos con otros dispositivos.",
    },
    {
      id: "no-service",
      question: "¿Qué pasa si me quedo sin datos?",
      answer:
        "Cuando alcances el límite de datos de tu plan, tu conexión de datos se desactivará automáticamente. Para volver a tener conexión, puedes comprar una extensión de datos, cambiar a otro plan o esperar a que termine la validez del plan.",
    },
    {
      id: "coverage",
      question: "¿Qué operadores usa RUTA34?",
      answer:
        "RUTA34 se asocia con operadores locales en cada destino para garantizar la mejor cobertura. Trabajamos con operadores de confianza en más de 30 países europeos para asegurar conectividad confiable.",
    },
    {
      id: "emergency",
      question: "¿Puedo llamar a emergencias con eSIM?",
      answer:
        "Sí. Las llamadas de emergencia (911, 112, etc.) pueden hacerse incluso sin servicio activo o con eSIM desactivada en muchos países. Sin embargo, te recomendamos tener datos activos para poder contactar servicios.",
    },
    {
      id: "change-settings",
      question: "¿Puedo cambiar mis configuraciones después?",
      answer:
        "Sí. Puedes cambiar la mayoría de configuraciones desde tu teléfono en cualquier momento. Si necesitas cambiar datos personales de tu pedido, contactanos por WhatsApp.",
    },
  ];

  return (
    <div className="bg-[var(--color-cream)] min-h-[100dvh]">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 border-b border-[var(--color-line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <Logo className="h-9" />
        </div>
      </header>

      {/* Hero */}
      <HelpHero
        title="Preguntas frecuentes"
        subtitle="Respuestas a todo lo que quieras saber."
        imageSrc="/images/v2/estacion-senior.jpg"
        imageAlt="FAQ"
      />

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <Breadcrumb items={breadcrumbItems} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="text-lg text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
            Si tu pregunta no está aquí, siempre puedes contactarnos por WhatsApp. Nuestro equipo te atiende de lunes a sábado, de 8 a 21 h (hora de España).
          </p>
        </motion.div>

        {/* Categories */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-8">
              Todo sobre eSIM y planes
            </h3>
            <FAQAccordion items={faqItems.slice(0, 8)} />
          </motion.div>
        </div>

        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-2xl font-extrabold text-[var(--color-navy)] mb-8">
              Datos y conectividad
            </h3>
            <FAQAccordion items={faqItems.slice(8, 15)} />
          </motion.div>
        </div>

        {/* Still have questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16"
        >
          <div className="p-8 rounded-3xl bg-[var(--color-navy)] text-white text-center">
            <h3 className="text-2xl font-extrabold mb-4">¿No encontraste tu respuesta?</h3>
            <p className="mb-6 text-white/90 max-w-2xl mx-auto">
              Nuestro equipo de soporte está aquí para ayudarte. Contactanos directamente por WhatsApp.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] text-white font-bold px-8 py-3 rounded-2xl transition-all"
            >
              <span><Glyph e="💬" size={20} /></span>
              Contactar por WhatsApp
            </a>
          </div>
        </motion.div>

        <BottomHelpBanner />
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--color-line)] bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-center items-center gap-4 text-xs text-[var(--color-ink-2)]">
          <span>Pago 100% seguro</span>
          <span>•</span>
          <span>Tus datos protegidos</span>
          <span>•</span>
          <span>Soporte L-S 8 a 21 h (ES)</span>
          <span>•</span>
          <span>© RUTA34 Telecom 2026</span>
        </div>
      </footer>
    </div>
  );
}
