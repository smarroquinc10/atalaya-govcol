import { BarraRecorrido } from "@/components/Recorrido";
import { Bienvenida } from "@/components/Bienvenida";
import { BarraAccesibilidad } from "@/components/BarraAccesibilidad";
import { INICIO_ACCESIBILIDAD } from "@/lib/accesibilidad";
import { rootMetadata } from "@/lib/seo";
import { Suspense } from "react";
import type { Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import { BarraGovco } from "@/components/BarraGovco";
import { Navegacion } from "@/components/Navegacion";
import { BusquedaGlobal } from "@/components/BusquedaGlobal";
import { Regreso } from "@/components/Regreso";
import { Pie } from "@/components/Pie";
import { SesionCuenta } from '@/components/SesionCuenta';
import "./globals.css";
import "./video.css";

/*
  Tres voces (DESIGN.md 3.1): Source Serif 4 para el despacho y los titulares de documento,
  IBM Plex Sans para la interfaz y las tapas, IBM Plex Mono solo para radicados y siglas.
  Montserrat no se carga: el logotipo va trazado a contornos dentro del SVG de la marca.
*/
const serif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});
const sans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata = rootMetadata;

export const viewport: Viewport = {
  themeColor: "#1B2A49",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-tema="claro": el modo oscuro de tokens.css se enciende cuando todas las pantallas usen
    // los tokens semánticos; hoy bandeja, ficha, agenda, fuentes y registro aún llevan colores fijos.
    <html suppressHydrationWarning lang="es-CO" data-tema="claro" className={`${serif.variable} ${sans.variable} ${mono.variable} h-full antialiased`}>
      <head><script dangerouslySetInnerHTML={{ __html: INICIO_ACCESIBILIDAD }} /></head>
      <body className="flex min-h-full flex-col bg-lienzo text-texto">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-sello bg-noche-2 px-4 py-3 text-ui font-semibold text-noche-texto focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Saltar al contenido
        </a>
        <BarraGovco />
        <div className="sticky top-0 z-40">
        <p className="border-b border-filete bg-hundido">
          <span className="aviso-prototipo mx-auto block max-w-pagina text-texto-2">
            Atalaya es un proyecto independiente. No es un sitio oficial del Estado ni de la Rama Judicial.
          </span>
        </p>
        <Suspense fallback={null}><BarraRecorrido /></Suspense>
        <BusquedaGlobal />
        </div>
        <Suspense fallback={<div className="h-14" aria-label="Cargando navegación" />}><Navegacion /></Suspense>
        <main id="contenido" className="flex-1">
          <Suspense fallback={null}><Regreso /></Suspense>
          <Suspense fallback={null}><Bienvenida /></Suspense>
          <Suspense fallback={<p role="status" className="p-6">Cargando página…</p>}><SesionCuenta>{children}</SesionCuenta></Suspense>
        </main>
        <Pie />
        <BarraAccesibilidad />
      </body>
    </html>
  );
}
