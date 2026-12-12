"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MarcaCompacta, MarcaGovcol } from "./marca/Marca";

/*
  Cabecera de la aplicación.
  - Hoja con filete inferior en las pantallas de trabajo; sobre noche en la portada (tapa).
  - Activo: texto en tinta con filete inferior de 2 px. Nunca ámbar ni píldora.
  - Celular: botón «Menú» que abre la navegación a pantalla completa y anuncia su estado.
  «Cómo funciona» se agrega cuando exista su página (plan-impacto 4.7).
*/
const ENLACES = [
  { href: "/bandeja", texto: "Bandeja" },
  { href: "/agenda", texto: "Agenda" },
  { href: "/fuentes", texto: "Fuentes" },
  { href: "/registrar", texto: "Registrar" },
  { href: "/como-funciona", texto: "Cómo funciona" },
];

export function Navegacion() {
  const ruta = usePathname();
  const tapa = ruta === "/" || ruta === "/como-funciona";
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const activo = (href: string) => ruta === href || (href === "/bandeja" && ruta.startsWith("/proceso"));

  // Cerrar con Escape y devolver el foco al botón; bloquear el desplazamiento del fondo.
  useEffect(() => {
    if (!abierto) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = previo;
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const fondo = tapa ? "sobre-noche bg-noche border-noche-filete" : "bg-hoja border-filete";
  const tintaEnlace = tapa ? "text-noche-texto-2 hover:text-noche-texto" : "text-texto-2 hover:text-texto";
  const tintaActivo = tapa ? "text-noche-texto border-noche-texto" : "text-texto-titular border-filete-fuerte";

  return (
    <header className={`border-b ${fondo}`}>
      <div className="mx-auto flex h-14 max-w-pagina items-center justify-between gap-6 px-4 sm:px-6 lg:h-18 lg:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center no-underline" aria-label="Atalaya GovCol, ir a la portada">
          {/* Celular: compacta (DESIGN.md 11.2). Escritorio: marca completa con el descriptor GOVCOL de la lámina. */}
          <MarcaCompacta tono={tapa ? "negativo" : "claro"} decorativa className="block h-6 w-auto lg:hidden" />
          <MarcaGovcol tono={tapa ? "negativo" : "claro"} decorativa className="hidden h-12 w-auto lg:block" />
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-stretch gap-1">
            {ENLACES.map((e) => {
              const a = activo(e.href);
              return (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    aria-current={a ? "page" : undefined}
                    className={`flex min-h-11 items-center border-b-2 px-3 text-ui font-medium no-underline ${
                      a ? tintaActivo : `border-transparent ${tintaEnlace}`
                    }`}
                  >
                    {e.texto}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={boton}
          type="button"
          className={`inline-flex min-h-11 items-center gap-2 rounded-sello border px-3 text-ui font-medium md:hidden ${
            tapa ? "border-noche-trazo text-noche-texto" : "border-control text-texto-titular"
          }`}
          aria-expanded={abierto}
          aria-controls="menu-principal"
          onClick={() => setAbierto(true)}
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" focusable="false">
            <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          Menú
        </button>
      </div>

      {abierto ? (
        <div
          id="menu-principal"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
          className="sobre-noche fixed inset-0 z-50 flex flex-col bg-noche text-noche-texto md:hidden"
        >
          <div className="flex h-14 items-center justify-between border-b border-noche-filete px-4">
            <MarcaCompacta tono="negativo" decorativa className="block h-6 w-auto" />
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-sello border border-noche-trazo px-3 text-ui font-medium text-noche-texto"
              onClick={() => {
                setAbierto(false);
                boton.current?.focus();
              }}
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" focusable="false">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              Cerrar
            </button>
          </div>
          <nav aria-label="Principal" className="px-4">
            <ul>
              <li className="border-b border-noche-filete">
                <Link href="/" onClick={() => setAbierto(false)} className="flex min-h-16 items-center text-titulo-2 font-semibold text-noche-texto no-underline">
                  Portada
                </Link>
              </li>
              {ENLACES.map((e) => (
                <li key={e.href} className="border-b border-noche-filete">
                  <Link
                    href={e.href}
                    onClick={() => setAbierto(false)}
                    aria-current={activo(e.href) ? "page" : undefined}
                    className="flex min-h-16 items-center justify-between text-titulo-2 font-semibold text-noche-texto no-underline"
                  >
                    {e.texto}
                    {activo(e.href) ? <span className="text-meta font-normal text-noche-texto-2">Está aquí</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-auto border-t border-noche-filete px-4 py-4 text-meta text-noche-texto-2">
            Propuesta para el reto de la Rama Judicial. Prototipo con datos ficticios.
          </p>
        </div>
      ) : null}
    </header>
  );
}
