import type { Metadata } from "next";
import { ConsultaEnVivo, PegarRadicados, RegistrarProceso, SubirHoja } from "@/components/Registro";

export const metadata: Metadata = { title: "Registrar un proceso" };

/*
  Registrar. Modo: operar. Plan en docs/diseno/sistema/plan-impacto.md, 4.6, y lenguaje.md 3.2.
  R1 el campo del radicado como instrumento, con su regla de siete segmentos · R2 fuentes que aplican ·
  R3 carga en lote [Condicionado] · R4 consulta pública en vivo, el único lugar donde se ve el ámbar
  mientras corre una consulta real.
*/

export default function Registrar() {
  return (
    <div>
      <header className="border-b border-filete bg-hoja">
        <div className="mx-auto max-w-pagina px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
          <h1 className="titular text-titulo-1 sm:text-cifra">Registrar un proceso</h1>
          <p className="mt-3 max-w-lectura text-cuerpo text-texto-2">
            Desde que lo registra, Atalaya lo consulta cada mañana en las fuentes que lo cubren y le avisa solo si hay algo nuevo.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-pagina gap-14 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-8">
        <section aria-labelledby="uno" className="min-w-0">
          <h2 id="uno" className="sr-only">
            Registrar un proceso por su radicado
          </h2>
          <RegistrarProceso />
        </section>

        <aside aria-label="Antes de registrar" className="lg:pt-1">
          <div className="border-t border-filete-fuerte pt-3">
            <p className="versalitas text-texto-2">Nota</p>
            <p className="mt-2 text-ui text-texto">
              La primera consulta es el punto de partida: lo que ya existía en el expediente no se le avisa como novedad.
            </p>
            <p className="mt-3 text-ui text-texto-2">
              Esta es una demostración: nada de lo que escriba aquí se guarda.
            </p>
          </div>
        </aside>
      </div>

      <section aria-labelledby="varios" className="mt-16 border-t border-filete bg-hoja">
        <div className="mx-auto max-w-pagina px-4 py-10 sm:px-6 lg:px-8">
          <h2 id="varios" className="titular text-titulo-2">
            Registrar varios procesos
          </h2>
          <p className="mt-1 max-w-lectura text-ui text-texto-2">
            Prototipo: revisa que cada radicado tenga 23 dígitos, pero todavía no los registra.
          </p>
          <div className="mt-6 grid gap-10 lg:grid-cols-2">
            <PegarRadicados />
            <SubirHoja />
          </div>
        </div>
      </section>

      <section aria-labelledby="en-vivo" className="mx-auto max-w-pagina px-4 pt-12 sm:px-6 lg:px-8">
        <h2 id="en-vivo" className="titular text-titulo-2">
          Consultar un radicado en vivo
        </h2>
        <p className="mt-1 max-w-lectura text-ui text-texto-2">
          Escriba un radicado real: Atalaya consulta la CPNU de la Rama Judicial y le muestra despacho, fechas y actuaciones, sin las partes. Es la
          única consulta real de esta demostración.
        </p>
        <div className="mt-6 max-w-3xl">
          <ConsultaEnVivo />
        </div>
      </section>
    </div>
  );
}
