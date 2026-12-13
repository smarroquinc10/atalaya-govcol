import { metadataForRoute, jsonLdForRoute, serializeJsonLd } from "@/lib/seo";
export const metadata = metadataForRoute("/como-funciona");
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



const PASOS = [
  {
    titulo: "Usted registra sus radicados",
    texto: "Una sola vez por proceso, con el radicado de 23 dígitos. Atalaya identifica qué fuentes corresponden a cada uno.",
    href: "/registrar",
    enlace: "Registrar un proceso",
  },
  {
    titulo: "Usted solicita la consulta",
    texto: "Atalaya consulta CPNU o SAMAI a petición suya. Las demás fuentes se revisan mediante enlaces a sus portales. Si una consulta falla, se informa por separado.",
    href: "/estado-fuentes",
    enlace: "Ver el estado de las fuentes",
  },
  {
    titulo: "Atalaya conserva cada novedad",
    texto: "Todas las novedades se muestran con su fuente y sus anexos. Si las fuentes entregan versiones distintas de una actuación, se conservan ambas. Los filtros permiten localizar actuaciones sin eliminar las demás.",
    href: "/bandeja",
    enlace: "Ver la bandeja y el ejemplo del 11 de diciembre de 2026",
  },
  {
    titulo: "Le informa solo lo que cambió",
    texto: "Cada novedad indica su fuente y la hora de consulta, e incluye el enlace al original cuando está disponible.",
    href: "/bandeja",
    enlace: "Ver una novedad con su procedencia",
  },
];

export default function ComoFunciona() {
  return (
    <div><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(jsonLdForRoute("/como-funciona"))}} />
      {/* C1 · Tapa con la figura */}
      <section aria-labelledby="titulo-como" className="sobre-noche bg-noche text-noche-texto">
        <div className="mx-auto max-w-pagina px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
          <h1 id="titulo-como" className="max-w-[46rem] text-tapa font-semibold text-noche-texto">
            Consulte sus procesos y revise cada fuente.
          </h1>
          <p className="mt-6 max-w-[38rem] text-titulo-3 text-noche-texto-2">
            Atalaya reúne en una bandeja las consultas que usted solicita. Cada ficha conserva su fuente. Los ejemplos de avisos por correo son ficticios:
            esta versión no accede a su buzón ni recibe correos reenviados.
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
              La cobertura varía entre plataformas. Aquí puede revisar qué información ofrece cada una y cuáles permiten consultas desde Atalaya.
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
                    <span className="font-mono text-micro uppercase">Limitaciones · </span>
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
