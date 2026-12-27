import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const nextIntlMiddleware = createMiddleware(routing);

// ── Rutas del portal (requieren autenticación) ────────────────────────────────
const PROTECTED_PORTAL = ["/admin", "/pedidos", "/facturas", "/wallet"];

function isPortalRoute(pathname: string) {
  return PROTECTED_PORTAL.some(
    (r) => pathname === r || pathname.startsWith(r + "/")
  );
}

// ── CSP con nonce por request ──────────────────────────────────────────────────
// Reemplaza 'unsafe-inline' en script-src: cada script inline debe llevar el
// nonce exacto de este request (ver GTM.tsx, MetaPixel.tsx, JsonLd.tsx,
// app/layout.tsx). 'unsafe-eval' solo en dev, lo necesita el HMR de Turbopack.
function buildCsp(nonce: string, isDev: boolean) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://js.stripe.com https://checkout.stripe.com`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com https://region1.google-analytics.com https://www.facebook.com",
    // wss://*.supabase.co: el saldo del wallet en vivo usa Supabase Realtime (WebSocket).
    // En desarrollo se permite además el Supabase LOCAL (scripts/local-db.sh); sin esto el navegador
    // bloquea sus llamadas ("Failed to fetch": cerrar sesión, Realtime…).
    `connect-src 'self' https://*.supabase.co wss://*.supabase.co${isDev ? " http://127.0.0.1:54321 ws://127.0.0.1:54321 http://localhost:54321 ws://localhost:54321" : ""} https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://region1.analytics.google.com https://www.googletagmanager.com https://www.facebook.com https://connect.facebook.net https://api.stripe.com https://checkout.stripe.com`,
    "frame-src https://www.googletagmanager.com https://js.stripe.com https://checkout.stripe.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com",
    // En desarrollo no se fuerza https: el Supabase local es http://127.0.0.1.
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

// ── Middleware unificado ──────────────────────────────────────────────────────
export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  function withCsp(response: NextResponse) {
    response.headers.set("Content-Security-Policy", csp);
    return response;
  }

  // /login es público — no necesita auth ni locale
  if (pathname.startsWith("/login")) {
    return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  // /vicky (colaboración Victoria Casteluchi) es un Route Handler propio
  // (app/vicky/route.ts) que fija la atribución y redirige a la home —
  // no lleva locale prefix, así que no debe pasar por next-intl.
  if (pathname === "/vicky") {
    return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  // /wa es el redirect a WhatsApp que usan los emails (ver app/wa/route.ts) —
  // tampoco lleva locale prefix. Sin este bypass, next-intl lo redirige a
  // /es/wa, que no existe, y da 404 (bug reportado: el botón de WhatsApp de
  // los emails llevaba a esimruta34.com/es/wa).
  if (pathname === "/wa") {
    return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  // Rutas del portal: verificar sesión Supabase
  if (isPortalRoute(pathname)) {
    let response = NextResponse.next({ request: { headers: requestHeaders } });
    let user: unknown = null;

    // Falla cerrada: si Supabase no está configurado (p. ej. variables
    // ausentes en un Preview) o no responde, se trata como "sin sesión" y se
    // redirige a /login en vez de devolver un 500. Nunca concede acceso.
    try {
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) =>
                request.cookies.set(name, value)
              );
              response = NextResponse.next({ request: { headers: requestHeaders } });
              cookiesToSet.forEach(({ name, value, options }) =>
                response.cookies.set(name, value, options)
              );
            },
          },
        }
      );
      const { data } = await supabase.auth.getUser();
      user = data.user;
    } catch (err) {
      console.error(
        "[proxy] No se pudo verificar la sesión de Supabase:",
        err instanceof Error ? err.message : "error desconocido"
      );
    }

    if (!user) {
      return withCsp(NextResponse.redirect(new URL("/login", request.url)));
    }

    return withCsp(response);
  }

  // Rutas públicas de la tienda: next-intl gestiona el locale (ES/PT).
  // Le pasamos un request clonado con x-nonce ya seteado — next-intl arma su
  // propia NextResponse.next() a partir de este request, así que el header
  // viaja igual hasta los Server Components (headers() en app/layout.tsx).
  const nonceRequest = new NextRequest(request, { headers: requestHeaders });
  const intlResponse = nextIntlMiddleware(nonceRequest);
  return withCsp(intlResponse);
}

export const config = {
  matcher: [
    // Activa el middleware para todas las rutas excepto:
    // - API routes
    // - Static files (_next, assets)
    // - Archivos con extensión (favicon, robots, sitemap)
    // - Rutas de metadata de Next.js (icon, apple-icon, favicon, manifest)
    "/((?!api|_next|_vercel|icon|apple-icon|favicon.*|manifest.*|.*\\..*).*)",
  ],
};
