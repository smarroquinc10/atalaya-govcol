import Link from "next/link";
import { FUENTES, resumenDelDia } from "@/data/demo";
import { IconoCheck, IconoFallo, IconoInfo } from "@/components/Iconos";

const PASOS = [
  {
    titulo: "Registras tus radicados una vez",
    texto: "Pegas la lista o subes la hoja de cálculo que ya usas. Nada más.",
  },
  {
    titulo: "Atalaya consulta cada mañana",
    texto: "Revisa el correo y las cinco plataformas de la Rama Judicial por ti, sin evadir controles de acceso.",
  },
  {
    titulo: "Lees solo lo que cambió",
    texto: "Un informe por proceso, con el texto original, la fuente y el enlace para abrir el documento.",
  },
];

const PROMESAS = [
  {
    Icono: IconoCheck,
    titulo: "Cada dato dice de dónde salió",
    texto: "Fuente, fecha y hora de consulta, y un enlace al original. Si no hay enlace, lo decimos.",
  },
  {
    Icono: IconoFallo,
    titulo: "Si una fuente falla, lo ves",
    texto: "«Sin novedades» nunca significa «no se pudo consultar». Te decimos qué revisar directamente.",
  },
  {
    Icono: IconoInfo,
    titulo: "Atalaya no cuenta términos",
    texto: "Muestra los plazos tal como los publica el despacho. El cómputo sigue siendo tuyo.",
  },
];

export default function Portada() {
  const r = resumenDelDia();
  return (
    <>
      <section className="mx-auto grid max-w-5xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-16">
        <div className="aparece">
          <h1 className="font-serif text-[2.6rem] leading-[1.05] tracking-tight text-tinta sm:text-[3.6rem]">
            Un solo lugar para saber qué pasó hoy en tus procesos.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-pizarra">
            Hoy seguir un proceso exige revisar el correo y cinco plataformas, una por una. Atalaya las consulta por ti cada mañana y te muestra solo lo que cambió.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/bandeja"
              className="inline-flex min-h-12 items-center rounded-md bg-notarial px-6 text-base font-semibold text-white no-underline shadow-[0_1px_0_rgba(0,0,0,0.12)] hover:bg-notarial-hondo"
            >
              Ver demostración
            </Link>
            <Link href="/registrar" className="inline-flex min-h-12 items-center font-medium text-notarial underline hover:text-notarial-hondo">
              Cómo se cargan los procesos
            </Link>
          </div>
          <p className="mt-8 flex max-w-[34rem] items-start gap-2 rounded-md border border-ambar/30 bg-ambar-claro px-4 py-3 text-sm text-ambar">
            <IconoInfo className="mt-0.5 shrink-0 text-base" />
            <span>
              <strong className="font-semibold">Prototipo con datos ficticios.</strong> No es un servicio oficial de la Rama Judicial.
            </span>
          </p>
        </div>

        <figure className="aparece-2 rounded-xl border border-linea bg-papel p-5 sm:p-6" aria-labelledby="seis-lugares">
          <figcaption id="seis-lugares" className="font-serif text-xl text-tinta">
            Los seis lugares que revisas hoy
          </figcaption>
          <ul className="mt-4 divide-y divide-linea-suave">
            {FUENTES.map((f) => (
              <li key={f.id} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 text-sm sm:grid-cols-[9.5rem_1fr]">
                <span className="font-semibold text-tinta">{f.nombre}</span>
                <span className="text-pizarra">{f.limite}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-lg bg-notarial px-4 py-4 text-white">
            <p className="text-sm text-white/80">Con Atalaya, un informe cada mañana:</p>
            <p className="mt-1 font-serif text-[1.35rem] leading-snug">
              {r.conNovedad} de tus {r.procesos} procesos tuvieron novedades hoy.
            </p>
          </div>
        </figure>
      </section>

      <section className="border-y border-linea bg-papel">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <h2 className="font-serif text-3xl tracking-tight text-tinta">Cómo funciona</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            {PASOS.map((p, i) => (
              <li key={p.titulo}>
                <span className="cifras grid size-9 place-items-center rounded-full border border-notarial text-sm font-semibold text-notarial">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-tinta">{p.titulo}</h3>
                <p className="mt-1.5 leading-relaxed text-pizarra">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <h2 className="font-serif text-3xl tracking-tight text-tinta">Lo que puedes esperar</h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-3">
          {PROMESAS.map((p) => (
            <li key={p.titulo} className="border-t-2 border-tinta pt-4">
              <p className="flex items-center gap-2 text-lg font-semibold text-tinta">
                <p.Icono className="shrink-0 text-notarial" />
                {p.titulo}
              </p>
              <p className="mt-1.5 leading-relaxed text-pizarra">{p.texto}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12">
          <Link
            href="/bandeja"
            className="inline-flex min-h-12 items-center rounded-md bg-notarial px-6 text-base font-semibold text-white no-underline hover:bg-notarial-hondo"
          >
            Ver demostración
          </Link>
        </div>
      </section>
    </>
  );
}
