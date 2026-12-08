import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { Inter, PT_Serif } from "next/font/google";
import { GTMNoScript } from "@/components/analytics/GTM";
import { MetaPixelNoScript } from "@/components/analytics/MetaPixel";
import MaintenanceBanner from "@/components/landing/MaintenanceBanner";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Inter Display = Inter con el eje óptico (opsz) en su rango alto; el navegador
// lo aplica automáticamente en tamaños grandes (font-optical-sizing: auto).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

// PT Serif: solo acento editorial (campañas, quotes). Nunca precios ni formularios.
const ptSerif = PT_Serif({
  variable: "--font-pt-serif",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "RUTA34 Telecom — eSIM para Europa",
  description:
    "Llegás a Europa y ya estás conectado. eSIM instantánea para argentinos, uruguayos, chilenos y brasileños que viajan a Europa.",
  authors: [{ name: "RUTA34 Telecom" }],
  creator: "RUTA34 Telecom",
  keywords: "eSIM Europa, chip digital, internet sin roaming, eSIM Argentina, eSIM Brasil",
  openGraph: {
    title: "RUTA34 Telecom — eSIM para Europa",
    description: "Activá tu eSIM en minutos y olvidate del roaming.",
    siteName: "RUTA34 Telecom",
    locale: "es_AR",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    // iOS no admite SVG como apple-touch-icon: PNG 180×180 con la identidad V2.
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // Locale del request (lo fija el proxy de next-intl); rutas sin locale
  // (admin, login) caen en español.
  const locale = await getLocale();
  const htmlLang = locale === "pt" ? "pt-BR" : "es-AR";

  return (
    // lang sale del locale del request; HtmlLang (en [locale]/layout) lo mantiene
    // sincronizado cuando se cambia de idioma sin recargar la página.
    <html lang={htmlLang} suppressHydrationWarning className={`${inter.variable} ${ptSerif.variable} h-full`}>
      <body className="min-h-full font-sans">
        {/* Maintenance mode banner */}
        <MaintenanceBanner />

        {/* GTM noscript — debe ir inmediatamente después de <body> */}
        <GTMNoScript />

        {/* Meta Pixel noscript — debe ir inmediatamente después de <body> */}
        <MetaPixelNoScript />

        {children}
      </body>
    </html>
  );
}
