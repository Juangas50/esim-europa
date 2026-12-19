import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

/**
 * Marco común (header + footer) para las páginas internas del sitio B2C.
 * El Navbar es fixed de 64 px de alto, por eso el contenido arranca con pt-16.
 */
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="pt-16">{children}</div>
      <Footer />
    </>
  );
}
