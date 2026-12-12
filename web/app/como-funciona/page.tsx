import type { Metadata } from "next";
import Link from "next/link";
import { FUENTES } from "@/data/demo";
import { SIGLA } from "@/components/portada/siglas";
import { FiguraComoFunciona } from "@/components/figura/Figura";

/*
  Cómo funciona. Modo: leer. Plan en docs/diseno/sistema/plan-impacto.md, 4.7.
  C1 tapa nocturna con la figura técnica (la única isometría permitida, DESIGN.md 10.6 enmendado),
  C2 qué aporta cada fuente y qué no cubre, C3 los cuatro pasos de Atalaya.
  Todos los textos de las fuentes salen de data/demo.ts.
*/

export const metadata: Metadata = {
  title: "Cómo funciona",
  description: "Seis plataformas judiciales entran; una bandeja ordenada, con la fuente de cada dato, sale. Prototipo con datos ficticios.",
};

const PASOS = [
  {
    titulo: "Usted registra sus radicados",
    texto: "Una sola vez por proceso, con el radicado de 23 dígitos. Atalaya identifica qué fuentes aplican a cada uno.",
    href: "/registrar",
    enlace: "Registrar un proceso",
  },
  {
    titulo: "Atalaya consulta a las 06:00",
    texto: "Revisa las seis fuentes cada mañana, sin evadir controles de acceso. Si una no responde, lo dice aparte.",
    href: "/fuentes",
    enlace: "Ver el estado de las fuentes",
  },
  {
    titulo: "Coteja",
    texto: "La misma actuación vista en dos fuentes se muestra una sola vez. Si las versiones no coinciden, muestra ambas.",
    href: "/bandeja",
    enlace: "Ver la bandeja de hoy",
  },
  {
    titulo: "Le informa solo lo que cambió",
    texto: "Cada novedad va con su fuente, la hora de consulta y el enlace al original en la plataforma oficial.",
    href: "/bandeja",
    enlace: "Ver una novedad con su procedencia",
  },
];

export default function ComoFunciona() {
  return (
    <div>
      {/* C1 · Tapa con la figura */}
      <section aria-labelledby="titulo-como" className="sobre-noche bg-noche text-noche-texto">
        <div className="mx-auto max-w-pagina px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
          <h1 id="titulo-como" className="max-w-[46rem] text-tapa font-semibold text-noche-texto">
            <span className="block">Seis plataformas entran.</span> <span className="block">Una bandeja sale.</span>
          </h1>
          <p className="mt-6 max-w-[38rem] text-titulo-3 text-noche-texto-2">
            Cada mañana Atalaya recoge lo que publicaron el correo y las cinco plataformas judiciales, lo coteja y le entrega una sola
            bandeja ordenada. Cada ficha conserva la marca de la fuente de donde salió.
          </p>
          <div className="mt-12">
            <FiguraComoFunciona />
          </div>
        </div>
      </section>

      {/* C2 · Las seis fuentes */}
      <section aria-labelledby="titulo-fuentes" className="border-b border-filete bg-hoja">
        <div className="mx-auto grid max-w-pagina gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
          <div className="lg:col-span-4">
            <h2 id="titulo-fuentes" className="font-display text-titulo-1 font-semibold text-texto-titular">
              Qué hace cada fuente
            </h2>
            <p className="mt-4 text-cuerpo text-texto-2">
              Ninguna fuente lo cubre todo. Por eso Atalaya consulta las seis y le dice, para cada una, qué no alcanza a ver.
            </p>
          </div>
          <dl className="border-t-2 border-filete-fuerte lg:col-span-8">
            {FUENTES.map((f) => (
              <div key={f.id} className="grid gap-2 border-b border-filete py-5 sm:grid-cols-[7rem_1fr] sm:gap-6">
                <dt className="font-mono text-meta font-medium text-texto-titular">{SIGLA[f.id]}</dt>
                <dd>
                  <p className="text-cuerpo font-semibold text-texto">{f.nombreCompleto}</p>
                  <p className="mt-1 text-cuerpo text-texto">{f.aporta}</p>
                  <p className="mt-2 text-ui text-texto-2">
                    <span className="font-mono text-micro uppercase">No cubre · </span>
                    {f.limite}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* C3 · Lo que hace Atalaya */}
      <section aria-labelledby="titulo-pasos" className="bg-lienzo">
        <div className="mx-auto grid max-w-pagina gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
          <div className="lg:col-span-4">
            <h2 id="titulo-pasos" className="font-display text-titulo-1 font-semibold text-texto-titular">
              Qué hace Atalaya
            </h2>
            <p className="mt-4 text-cuerpo text-texto-2">
              Sus avisos son informativos. Las notificaciones válidas son las que hace el despacho por los medios que señala la ley.
            </p>
          </div>
          <ol className="border-t-2 border-filete-fuerte lg:col-span-8">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-filete py-6 sm:grid-cols-[5rem_1fr]">
                <span aria-hidden="true" className="font-mono text-titulo-1 font-medium text-texto-titular">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-titulo-3 font-semibold text-texto-titular">{p.titulo}</h3>
                  <p className="mt-2 text-cuerpo text-texto">{p.texto}</p>
                  <Link href={p.href} className="mt-3 inline-flex min-h-11 items-center text-ui text-enlace underline">
                    {p.enlace}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
