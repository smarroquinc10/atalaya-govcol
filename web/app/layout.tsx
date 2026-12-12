import type { Metadata, Viewport } from "next";
import { Newsreader, Public_Sans } from "next/font/google";
import { Navegacion } from "@/components/Navegacion";
import { IconoInfo } from "@/components/Iconos";
import "./globals.css";

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Atalaya: lo que pasó hoy en tus procesos",
    template: "%s | Atalaya",
  },
  description:
    "Prototipo para el GovTech Hackathon 2026. Reúne en un solo lugar las novedades de tus procesos judiciales, con la fuente y el enlace al original. Datos ficticios.",
};

export const viewport: Viewport = {
  themeColor: "#1e5a48",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${publicSans.variable} ${newsreader.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-md bg-notarial px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Saltar al contenido
        </a>
        <div className="bg-tinta text-[0.8125rem] text-white/90">
          <p className="mx-auto flex max-w-5xl items-start gap-2 px-4 py-2 sm:items-center sm:px-6">
            <IconoInfo className="mt-0.5 shrink-0 text-[15px] sm:mt-0" />
            <span>
              <strong className="font-semibold text-white">Prototipo con datos ficticios.</strong> No es un servicio oficial de la Rama Judicial.
            </span>
          </p>
        </div>
        <Navegacion />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <footer className="mt-20 border-t border-linea bg-papel">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-pizarra sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="max-w-prose">
              Atalaya no reemplaza las plataformas oficiales ni es un canal de notificación. Verifica siempre en la fuente.
            </p>
            <a
              href="https://github.com/smarroquinc10/atalaya-govcol"
              className="inline-flex min-h-11 items-center font-medium text-notarial underline hover:text-notarial-hondo"
            >
              Código en GitHub
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
