"use client";

import Link from "next/link";
import { BusquedaGlobal } from "./BusquedaGlobal";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MarcaCompacta, MarcaGovcol } from "./marca/Marca";

import { useCartera } from "./CarteraLocal";
import { useCuenta } from './SesionCuenta';
import { puedeRuta } from '@/lib/acceso';
import { cerrarSesion } from '@/lib/cuentas';

/*
  Cabecera de la aplicación.
  - Hoja con filete inferior en las pantallas de trabajo; sobre noche en la portada (tapa).
  - Activo: texto en tinta con filete inferior de 2 px. Nunca ámbar ni píldora.
  - Celular: botón Menú que abre la navegación a pantalla completa y anuncia su estado.
  Cómo funciona se agrega cuando exista su página (plan-impacto 4.7).
*/
const PUBLICOS=[{href:'/',texto:'Inicio'},{href:'/consulta',texto:'Consultar'},{href:'/fuentes',texto:'Fuentes'},{href:'/ayuda',texto:'Ayuda'},{href:'/ingresar',texto:'Iniciar sesión'}];
const ENTIDAD=[{href:'/entidad',texto:'Entidad'},{href:'/resumen',texto:'Resumen'},{href:'/entidad/dependencias',texto:'Dependencias'},{href:'/entidad/procesos',texto:'Procesos'},{href:'/consulta',texto:'Consultar'},{href:'/agenda',texto:'Agenda'},{href:'/ayuda',texto:'Ayuda'}];
const PROFESIONALES=[{href:'/bandeja',texto:'Mis procesos'},{href:'/despacho',texto:'Juzgado'},{href:'/resumen',texto:'Resumen'},{href:'/consulta',texto:'Consultar'},{href:'/agenda',texto:'Agenda'},{href:'/terminos',texto:'Términos'},{href:'/ayuda',texto:'Ayuda'}];

export function Navegacion() {
  const ruta = usePathname();const router=useRouter();
  const cuenta=useCuenta();
  const enlaces=(cuenta?(cuenta.rol==='entidad_admin'?ENTIDAD:PROFESIONALES):PUBLICOS).filter(e=>puedeRuta(cuenta?.rol??null,e.href) && !(cuenta && e.href==='/ingresar'));
  const salir=()=>{cerrarSesion();setAbierto(false);router.push('/');};
  const tapa = ruta === "/" || ruta === "/como-funciona";
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const origen = useRef<HTMLButtonElement | null>(null);
  const cartera = useCartera();
  const pendientes = cartera.procesos.reduce((n, p) => n + p.novedades.filter(a => !a.revisada).length, 0);
  const fallas = cartera.procesos.length ? new Set(cartera.procesos.filter(p => !p.resultado?.ok).map(p => p.resultado?.fuente ?? "Sin identificar")).size : 0;
  const contador = (href: string) => href === "/bandeja" ? ` · ${pendientes}` : href === "/fuentes" && fallas ? ` · ${fallas} sin respuesta` : "";
  const panel = useRef<HTMLDivElement>(null);
  const activo = (href: string) => ruta === href || (href === "/bandeja" && ruta.startsWith("/proceso"));

  // Cerrar con Escape y devolver el foco al botón; bloquear el desplazamiento del fondo.
  useEffect(() => {
    if (!abierto) return;
    const fondoInerte = Array.from(document.body.children).filter((el): el is HTMLElement => el instanceof HTMLElement && !el.contains(panel.current));
    const inertesPrevios = fondoInerte.map(el => el.inert);
    fondoInerte.forEach(el => { el.inert = true; });
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        const nodos = panel.current?.querySelectorAll<HTMLElement>("a, button");
        if (!nodos?.length) return;
        const primero = nodos[0]; const ultimo = nodos[nodos.length - 1];
        if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
        if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
      }
      if (e.key === "Escape") {
        setAbierto(false);
        (origen.current ?? boton.current)?.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      fondoInerte.forEach((el, i) => { el.inert = inertesPrevios[i]; });
      document.body.style.overflow = previo;
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const fondo = tapa ? "sobre-noche bg-noche border-noche-filete" : "bg-hoja border-filete";
  const tintaEnlace = tapa ? "text-noche-texto-2 hover:text-noche-texto" : "text-texto-2 hover:text-texto";
  const tintaActivo = tapa ? "text-noche-texto border-noche-texto" : "text-texto-titular border-filete-fuerte";

  return (
    <header className={`cabecera-app border-b ${fondo}`}>
      <div className="cabecera-fila mx-auto flex min-h-14 max-w-pagina items-center justify-between gap-6 px-4 py-2 sm:px-6 lg:min-h-18 lg:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center no-underline" aria-label="Atalaya GovCol, ir a la portada">
          {/* Celular: compacta (DESIGN.md 11.2). Escritorio: marca completa con el descriptor GOVCOL de la lámina. */}
          <MarcaCompacta tono={tapa ? "negativo" : "claro"} decorativa className="block h-6 w-auto lg:hidden" />
          <MarcaGovcol tono={tapa ? "negativo" : "claro"} decorativa className="hidden h-12 w-auto lg:block" />
        </Link>

        <BusquedaGlobal key={ruta} />

        <nav aria-label="Principal" className="hidden min-w-0 md:block">
          <ul className="flex flex-wrap items-stretch justify-end gap-1">
            {enlaces.map((e) => {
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
                    {e.texto}{contador(e.href)}
                  </Link>
                </li>
              );
            })}
            {cuenta ? <li><button type="button" onClick={salir} className="inline-flex min-h-11 items-center px-3 text-ui underline">Cerrar sesión</button></li> : null}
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
          onClick={(e) => { origen.current = e.currentTarget; setAbierto(true); }}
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
          className="menu-movil sobre-noche fixed inset-0 z-50 flex flex-col bg-noche text-noche-texto md:hidden"
        >
          <div className="menu-cabecera flex h-14 items-center justify-between border-b border-noche-filete px-4">
            <MarcaCompacta tono="negativo" decorativa className="block h-6 w-auto" />
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-sello border border-noche-trazo px-3 text-ui font-medium text-noche-texto"
              onClick={() => {
                setAbierto(false);
                (origen.current ?? boton.current)?.focus();
              }}
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" focusable="false">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              Cerrar
            </button>
          </div>
          <nav aria-label="Principal" className="menu-lista px-4">
            <ul>
              {enlaces.map((e) => (
                <li key={e.href} className="border-b border-noche-filete">
                  <Link
                    href={e.href}
                    onClick={() => setAbierto(false)}
                    aria-current={activo(e.href) ? "page" : undefined}
                    className="menu-enlace flex min-h-11 items-center justify-between text-titulo-3 text-noche-texto no-underline"
                  >
                    {e.texto}{contador(e.href)}
                    {activo(e.href) ? <span className="text-meta font-normal text-noche-texto-2">Está aquí</span> : null}
                  </Link>
                </li>
              ))}
              {cuenta ? <li><button type="button" onClick={salir} className="menu-enlace flex min-h-11 w-full items-center text-left text-titulo-3 text-noche-texto">Cerrar sesión</button></li> : null}
            </ul>
          </nav>
          <p className="border-t border-noche-filete px-4 py-4 text-meta text-noche-texto-2">
            No reemplaza las plataformas oficiales ni la notificación del despacho.
          </p>
        </div>
      ) : null}
      {ruta !== "/" && !abierto ? <nav aria-label="Accesos de audiencia" className="barra-inferior sobre-noche">
        {enlaces.filter(e=>['/ingresar','/mi-cuenta',cuenta?.rol==='entidad_admin'?'/entidad':cuenta?.rol==='despacho_judicial'?'/despacho':'/bandeja'].includes(e.href)).map(e => <Link key={e.href} href={e.href} aria-current={activo(e.href) ? "page" : undefined}><span aria-hidden="true">{e.href === "/bandeja" ? "▤" : "+"}</span><span>{e.texto}</span></Link>)}
        <button type="button" aria-expanded={abierto} aria-controls="menu-principal" onClick={e => { origen.current = e.currentTarget; setAbierto(true); }}><span aria-hidden="true">···</span><span>Más</span></button>
      </nav> : null}
    </header>
  );
}
