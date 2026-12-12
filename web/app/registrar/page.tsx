import type { Metadata } from "next";
import { ConsultaEnVivo, PegarRadicados, SubirHoja } from "@/components/Registro";

export const metadata: Metadata = { title: "Registrar procesos" };

export default function Registrar() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      <header>
        <h1 className="font-serif text-[2.25rem] leading-tight tracking-tight text-tinta sm:text-[2.75rem]">Registrar procesos</h1>
        <p className="mt-2 max-w-[36rem] text-lg leading-relaxed text-pizarra">
          Carga tu relación de procesos una sola vez. Desde ahí, Atalaya los consulta cada mañana.
        </p>
      </header>

      <section aria-labelledby="cargar" className="mt-10 rounded-xl border border-linea bg-papel p-4 sm:p-6">
        <h2 id="cargar" className="font-serif text-2xl tracking-tight text-tinta">
          Tu relación de procesos
        </h2>
        <div className="mt-5 grid gap-8">
          <PegarRadicados />
          <div className="border-t border-linea-suave pt-6">
            <SubirHoja />
          </div>
        </div>
      </section>

      <section aria-labelledby="en-vivo" className="mt-8 rounded-xl border border-linea bg-papel p-4 sm:p-6">
        <h2 id="en-vivo" className="font-serif text-2xl tracking-tight text-tinta">
          Consultar un radicado en vivo
        </h2>
        <p className="mt-1 max-w-[36rem] text-[0.95rem] text-pizarra">
          Prueba con un radicado real: Atalaya pregunta a la Consulta de Procesos de la Rama Judicial y te muestra despacho, fechas y actuaciones.
        </p>
        <div className="mt-5">
          <ConsultaEnVivo />
        </div>
      </section>
    </div>
  );
}
