import type { Metadata } from "next";
import { ConsultaEnVivo } from "@/components/Registro";
import { CargaMasiva } from "@/components/CargaMasiva";

export const metadata: Metadata = { title: "Registrar un proceso" };

/*
  Registrar. Modo: operar. Plan en docs/diseno/sistema/plan-impacto.md, 4.6, y lenguaje.md 3.2.
  R1 el campo del radicado como instrumento, con su regla de siete segmentos · R2 fuentes que aplican ·
  R3 carga en lote [Condicionado] · R4 consulta pública en vivo, el único lugar donde se ve el ámbar
  mientras corre una consulta real.
*/

export default function Registrar() {
  const configurado = Number(process.env.ATALAYA_LIMITE_LOTE ?? 20);
  const limite = Number.isSafeInteger(configurado) && configurado > 0 ? Math.min(configurado, 50) : 20;
  return (
    <div>
      <header className="border-b border-filete bg-hoja">
        <div className="mx-auto max-w-pagina px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
          <h1 className="titular text-titulo-1 sm:text-cifra">Registrar un proceso</h1>
          <p className="mt-3 max-w-lectura text-cuerpo text-texto-2">
            Consulte procesos y guárdelos en su cartera de este navegador. Las consultas se hacen cuando usted las solicita; no se envían avisos automáticos.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-pagina gap-14 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-8">
        <section aria-labelledby="uno" className="min-w-0">
          <h2 id="uno" className="sr-only">
            Registrar un proceso por su radicado
          </h2>
          <a className="enlace-tactil" href="#varios">Cargar varios procesos (Excel o CSV)</a><ConsultaEnVivo />
        </section>

        <aside aria-label="Antes de registrar" className="lg:pt-1">
          <div className="border-t border-filete-fuerte pt-3">
            <p className="versalitas text-texto-2">Nota</p>
            <p className="mt-2 text-ui text-texto">
              Atalaya no es un canal de notificación. Las notificaciones válidas son las que hace el despacho por los medios que señala la ley.
            </p>
            <p className="mt-3 text-ui text-texto-2">
              Atalaya no reemplaza la revisión en las plataformas oficiales. Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.
            </p>
          </div>
        </aside>
      </div>

      <section aria-labelledby="varios" className="mt-16 border-t border-filete bg-hoja">
        <div className="mx-auto max-w-pagina px-4 py-10 sm:px-6 lg:px-8">
          <h2 id="varios" className="titular text-titulo-2">
            Registrar varios procesos
          </h2>
          <CargaMasiva limite={limite} />
        </div>
      </section>

    </div>
  );
}
