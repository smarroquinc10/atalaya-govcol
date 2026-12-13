"use client";
/*
  Bienvenida del primer ingreso. Una sola tarjeta, sin pasos ni selector de perfil:
  el perfil sale de la cuenta. Cada botón lleva a su pantalla y cierra la tarjeta.
  No es ventana modal: la pantalla de trabajo sigue visible debajo.
  Se vuelve a ver desde Ayuda con el enlace Ver la bienvenida (/ayuda?bienvenida=1).
*/
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useCuenta} from "./SesionCuenta";
import { useEffect, useRef, useState } from "react";
import { cuentaDemo } from "@/lib/cuentas";

type Perfil = "abogado" | "despacho" | "entidad";

const CONTENIDO: Record<Perfil, { texto: string[]; acciones: { texto: string; href: string }[] }> = {
  entidad: {texto:["Aquí ve los procesos de cada dependencia y quién los lleva."],acciones:[{texto:"Vea el resumen por dependencia",href:"/entidad"},{texto:"Cree una dependencia",href:"/entidad/dependencias"},{texto:"Asigne abogados",href:"/entidad/dependencias#abogados"}]},
  abogado: {
    texto: [
      "Aquí ve lo que publican la Rama Judicial, SAMAI y las Publicaciones Procesales sobre sus procesos.",
      "Los colores son una referencia según las fechas publicadas. Confirme los términos en el expediente oficial.",
    ],
    acciones: [
      { texto: "Suba sus radicados", href: "/registrar#varios" },
      { texto: "Vea las audiencias", href: "/agenda" },
      { texto: "Revise los términos", href: "/terminos" },
    ],
  },
  despacho: {
    texto: [
      "Perfil de despacho de la Rama Judicial. Aquí ve los procesos de su despacho.",
      "Puede abrir SIRNA para revisar la información profesional del abogado. El correo y su participación en el proceso se confirman por separado.",
    ],
    acciones: [
      { texto: "Vea los procesos del despacho", href: "/despacho" },
      { texto: "Verifique al abogado en SIRNA", href: "/despacho#sirna" },
    ],
  },
};

const clave = (id: string) => `atalaya.bienvenida.v2.${id}`;

export function Bienvenida() {
  const cuenta=useCuenta();const parametros=useSearchParams();
  return cuenta?<TarjetaBienvenida key={cuenta.id+parametros.toString()}/>:null;
}

function TarjetaBienvenida() {
  const [estado, setEstado] = useState<{ perfil: Perfil; id: string } | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const c = cuentaDemo();
        if (!c || String(c.rol) === "ciudadano") return;
        const perfil: Perfil = c.rol === "entidad_admin" ? "entidad" : c.rol === "despacho_judicial" ? "despacho" : "abogado";
        const forzar = new URLSearchParams(window.location.search).get("bienvenida") === "1";
        if (forzar || !localStorage.getItem(clave(c.id))) setEstado({ perfil, id: c.id });
      } catch {
        /* sin almacenamiento local: no se muestra */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (estado) titulo.current?.focus();
  }, [estado]);

  if (!estado) return null;
  const { texto, acciones } = CONTENIDO[estado.perfil];
  const cerrar = () => {
    try { localStorage.setItem(clave(estado.id), "vista"); } catch { /* sin almacenamiento */ }
    setEstado(null);
  };

  return (
    <section
      aria-labelledby="titulo-bienvenida"
      className="mx-auto my-6 w-full max-w-lectura border border-filete bg-hoja px-4 py-5 sm:px-6"
      onKeyDown={(e) => { if (e.key === "Escape") cerrar(); }}
    >
      <h2 id="titulo-bienvenida" ref={titulo} tabIndex={-1} className="titular text-[1.5rem] leading-tight focus:outline-none">
        Le damos la bienvenida
      </h2>
      {texto.map((t) => (
        <p key={t} className="mt-3 text-[1.125rem] leading-relaxed">{t}</p>
      ))}
      <p className="mt-4 text-[1.125rem] font-semibold">Elija una opción:</p>
      <ul className="mt-3 grid gap-3 sm:flex sm:flex-wrap">
        {acciones.map((a, i) => (
          <li key={a.href}>
            <Link
              href={a.href}
              onClick={cerrar}
              className={`flex min-h-12 w-full items-center justify-center px-5 text-[1.125rem] font-semibold no-underline sm:w-auto ${
                i === 0 ? "bg-tinta text-hoja" : "border-2 border-tinta text-tinta"
              }`}
            >
              {a.texto}
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={cerrar} className="mt-5 min-h-12 text-[1.125rem] underline">
        Cerrar
      </button>
    </section>
  );
}
