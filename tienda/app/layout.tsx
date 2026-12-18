import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { BolsaProvider } from "@/components/Bolsa";
import { Cabecera } from "@/components/Cabecera";

export const metadata: Metadata = {
  title: { default: "Soul Shot Clothing Co.", template: "%s · Soul Shot Clothing Co." },
  description: "Playeras y hoodies con gráficos propios. Envíos dentro de México.",
  robots: { index: false, follow: false },
  icons: { icon: "/marca/firma-soul-shot.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <a className="saltar" href="#contenido">
          Saltar al contenido
        </a>
        <div className="franja-previa" role="note">
          <span>Vista previa privada · precios y existencias de prueba</span>
          <Link href="/estado">Estado</Link>
        </div>
        <BolsaProvider>
          <Cabecera />
          <main id="contenido">{children}</main>
          <footer className="pie">
            <p>Soul Shot Clothing Co. · México</p>
            <p>Lo que llevas dentro también se viste.</p>
            <p>
              <Link href="/estado">Estado de la vista previa</Link>
            </p>
          </footer>
        </BolsaProvider>
      </body>
    </html>
  );
}
