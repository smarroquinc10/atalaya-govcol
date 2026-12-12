"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoTorre } from "./Iconos";

const ENLACES = [
  { href: "/bandeja", texto: "Bandeja" },
  { href: "/agenda", texto: "Agenda" },
  { href: "/fuentes", texto: "Fuentes" },
  { href: "/registrar", texto: "Registrar procesos", corto: "Procesos" },
] as { href: string; texto: string; corto?: string }[];

export function Navegacion() {
  const ruta = usePathname();
  const activo = (href: string) => ruta === href || (href === "/bandeja" && ruta.startsWith("/proceso"));

  return (
    <header className="border-b border-linea bg-papel">
      <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
        <Link
          href="/"
          className="flex min-h-12 items-center gap-2 self-start text-tinta no-underline"
          aria-label="Atalaya, ir a la portada"
        >
          <span className="grid size-8 place-items-center rounded-md bg-notarial text-[18px] text-white">
            <IconoTorre />
          </span>
          <span className="font-serif text-[1.45rem] font-medium leading-none tracking-tight">Atalaya</span>
        </Link>
        <nav aria-label="Principal" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-0.5 whitespace-nowrap sm:gap-1">
            {ENLACES.map((e) => {
              const a = activo(e.href);
              return (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    aria-current={a ? "page" : undefined}
                    className={`relative flex min-h-11 items-center rounded-md px-2.5 text-[0.95rem] sm:px-3 no-underline transition-colors ${
                      a ? "font-semibold text-tinta" : "text-pizarra hover:bg-piedra hover:text-tinta"
                    }`}
                  >
                    {e.corto ? (
                      <>
                        <span className="sm:hidden">{e.corto}</span>
                        <span className="hidden sm:inline">{e.texto}</span>
                      </>
                    ) : (
                      e.texto
                    )}
                    {a ? <span aria-hidden className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-notarial" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
