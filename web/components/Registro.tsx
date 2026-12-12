"use client";

import { useId, useMemo, useState } from "react";
import { PROCESOS, type FuenteId } from "@/data/demo";
import { esRadicadoValido, fecha, fechaHora, formatoRadicado, soloDigitos } from "@/lib/formato";
import { IconoBuscar, IconoExterno, IconoSubir } from "./Iconos";
import { BLOQUES, partirRadicado } from "./Radicado";
import { TiraFuentes } from "./TiraFuentes";
import { SIGLA } from "./portada/siglas";

/*
  Registro de procesos. Modo: operar; es el único formulario y debe sentirse como instrumento
  (plan-impacto 4.6). Textos de docs/diseno/lenguaje.md 3.2.
*/

// Nombres de referencia de los siete bloques. Pendiente: confirmarlos con el acuerdo del Consejo
// Superior de la Judicatura antes de publicar (plan-impacto 4.6, R2).
const NOMBRES = ["Departamento y municipio", "Entidad", "Especialidad", "Despacho", "Año", "Consecutivo", "Recurso"];

/** Reglas de ESTA demostración para deducir las fuentes que aplican a un radicado. */
function fuentesQueAplican(d: string): FuenteId[] {
  const entidad = d.slice(5, 7);
  const especialidad = d.slice(7, 9);
  const administrativo = entidad === "33" || especialidad === "33";
  const laboral = especialidad === "05";
  const lista: FuenteId[] = ["correo"];
  if (!administrativo) lista.push("sgde", "cpnu");
  if (administrativo) lista.push("samai");
  lista.push("publicaciones");
  if (laboral) lista.push("siugj");
  return lista;
}

function enumerar(xs: string[]) {
  return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;
}

/** Arco del reloj de la marca: solo indica una consulta real en curso. Sin giro ni pulso. */
function ArcoConsulta() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" className="stroke-filete" strokeWidth="2" />
      <path d="M12 3a9 9 0 0 1 9 9" fill="none" className="stroke-marca-ambar" strokeWidth="3" strokeLinecap="butt" />
    </svg>
  );
}

export function RegistrarProceso() {
  const id = useId();
  const [valor, setValor] = useState("");
  const [alias, setAlias] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [registrado, setRegistrado] = useState<string | null>(null);

  const d = soloDigitos(valor).slice(0, 23);
  const letras = /[^\d\s.\-]/.test(valor);
  const bloques = partirRadicado(d.padEnd(23, " "));
  const completo = d.length === 23;
  const aplican = completo ? fuentesQueAplican(d) : [];
  const noAplican = (["correo", "sgde", "samai", "cpnu", "publicaciones", "siugj"] as FuenteId[]).filter((f) => !aplican.includes(f));

  function validar(): string | null {
    if (letras) return "El radicado solo lleva números.";
    if (d.length !== 23) return `El radicado debe tener 23 dígitos. Usted escribió ${d.length}.`;
    const ya = PROCESOS.find((p) => p.radicado === d);
    if (ya) return `Este radicado ya está en su lista como «${ya.alias}».`;
    return null;
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const m = validar();
    setError(m);
    if (!m) setRegistrado(d);
  }

  const finales = BLOQUES.map((_, i) => BLOQUES.slice(0, i + 1).reduce((a, b) => a + b, 0));
  return (
    <form onSubmit={enviar} noValidate className="grid gap-8">
      <div>
        <label htmlFor={id} className="block text-cuerpo font-semibold text-texto">
          Radicado
        </label>
        <p id={`${id}-ayuda`} className="mt-1 max-w-lectura text-ui text-texto-2">
          Escriba los 23 dígitos, sin espacios ni guiones. Lo encuentra en el acta de reparto o en cualquier providencia del proceso.
          Ejemplo: <span className="cifras font-mono text-texto">11001310301220259045600</span>.
        </p>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
            setRegistrado(null);
            if (error) setError(null);
          }}
          onBlur={() => valor && setError(validar())}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-ayuda ${id}-contador${error ? ` ${id}-error` : ""}`}
          className="campo-radicado mt-3 block min-h-16 w-full rounded-sello border border-control bg-hoja px-4 font-mono text-titulo-3 font-medium text-texto placeholder:text-texto-2 aria-invalid:border-falla-grafico sm:text-titulo-1"
        />

        {/* Regla de siete segmentos: cada bloque se llena en tinta al completarse. */}
        <div aria-hidden="true" className="mt-3 flex gap-1">
          {BLOQUES.map((n, i) => {
            const fin = finales[i];
            const desde = fin - n;
            const lleno = d.length >= fin;
            const parcial = !lleno && d.length > desde;
            return (
              <div key={i} className="min-w-0" style={{ flexGrow: n, flexBasis: 0 }}>
                <div className={`segmento-regla h-1 ${lleno ? "bg-filete-fuerte" : parcial ? "bg-control" : "bg-filete"}`} />
                <p className={`cifras mt-1.5 font-mono text-meta ${lleno ? "text-texto-titular" : "text-texto-2"}`}>{bloques[i].trim() || "·".repeat(n)}</p>
              </div>
            );
          })}
        </div>
        <p id={`${id}-contador`} aria-live="polite" className="cifras mt-3 text-meta text-texto-2">
          {d.length} de 23 dígitos
        </p>
        {error ? (
          <p id={`${id}-error`} className="mt-2 text-ui font-medium text-falla-texto">
            {error}
          </p>
        ) : null}
        <p className="mt-2 text-meta text-texto-2">
          <span>Bloques, en orden: {NOMBRES.join(", ").toLowerCase()}. </span>
          Los nombres de los bloques son de orientación; la estructura del radicado la fija la Rama Judicial.
        </p>
      </div>

      <div>
        <label htmlFor={`${id}-alias`} className="block text-ui font-semibold text-texto">
          Alias (opcional)
        </label>
        <p id={`${id}-alias-ayuda`} className="mt-1 max-w-lectura text-meta text-texto-2">
          Un nombre corto para reconocer el proceso. Evite nombres de personas: el alias aparece en los avisos por correo.
        </p>
        <input
          id={`${id}-alias`}
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          aria-describedby={`${id}-alias-ayuda`}
          className="mt-2 block min-h-fila w-full rounded-sello border border-control bg-hoja px-3 text-cuerpo text-texto"
        />
      </div>

      {completo && !letras ? (
        <div className="aparece">
          <p className="text-ui font-medium text-texto">Fuentes que Atalaya consultará para este proceso</p>
          <div className="mt-2">
            <TiraFuentes modo="registro" aplican={aplican} etiqueta="Fuentes que aplican a este radicado" />
          </div>
          <p className="mt-2 max-w-lectura text-meta text-texto-2">
            Fuentes que no cubren este proceso: {enumerar(noAplican.map((f) => SIGLA[f]))}. Deducido con las reglas de esta demostración a partir de la
            entidad y la especialidad del radicado.
          </p>
        </div>
      ) : null}

      <div>
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-sello bg-noche-2 px-6 text-cuerpo font-semibold text-noche-texto hover:bg-noche sm:w-auto">
          Registrar proceso
        </button>
        {registrado ? (
          <div role="status" className="mt-4 max-w-lectura border-y border-filete-fuerte py-3">
            <p className="text-ui font-semibold text-texto">
              Proceso registrado: <span className="font-mono">{formatoRadicado(registrado)}</span>
              {alias ? ` («${alias}»)` : ""}.
            </p>
            <p className="mt-1 text-ui text-texto-2">
              Atalaya hará la primera consulta. Esa consulta es el punto de partida y no genera avisos. En esta demostración no se guarda nada.
            </p>
          </div>
        ) : null}
      </div>
    </form>
  );
}

const EJEMPLO = "11001-31-03-012-2025-90456-00\n05001310500420249011200";

export function PegarRadicados() {
  const id = useId();
  const [texto, setTexto] = useState("");
  const lineas = useMemo(
    () =>
      texto
        .split(/[\n,;]+/)
        .map((l) => l.trim())
        .filter(Boolean),
    [texto],
  );
  const validos = lineas.filter(esRadicadoValido);
  const invalidos = lineas.filter((l) => !esRadicadoValido(l));
  const unicos = Array.from(new Set(validos.map(soloDigitos)));

  return (
    <div>
      <label htmlFor={id} className="block text-ui font-semibold text-texto">
        Pegue varios radicados
      </label>
      <p id={`${id}-ayuda`} className="mt-1 text-meta text-texto-2">
        Uno por línea, con o sin guiones. Atalaya revisa que cada uno tenga 23 dígitos.
      </p>
      <textarea
        id={id}
        aria-describedby={`${id}-ayuda`}
        rows={4}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={EJEMPLO}
        className="mt-2 block w-full rounded-sello border border-control bg-hoja px-3 py-2.5 font-mono text-ui text-texto placeholder:text-texto-2"
      />
      {lineas.length ? (
        <div aria-live="polite" className="mt-3 text-ui">
          <p className="cifras font-medium text-texto">
            {unicos.length} {unicos.length === 1 ? "radicado válido" : "radicados válidos"}
            {validos.length > unicos.length ? `, ${validos.length - unicos.length} repetidos` : ""}
            {invalidos.length ? `, ${invalidos.length} ${invalidos.length === 1 ? "línea no es" : "líneas no son"} un radicado` : ""}.
          </p>
          {invalidos.length ? (
            <ul className="cifras mt-1 font-mono text-meta text-falla-texto">
              {invalidos.map((l, i) => (
                <li key={`${l}-${i}`}>
                  {l} ({soloDigitos(l).length} dígitos)
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function SubirHoja() {
  const id = useId();
  const [archivo, setArchivo] = useState<string | null>(null);
  return (
    <div>
      <p className="text-ui font-semibold text-texto">O elija la hoja de cálculo que ya usa</p>
      <p className="mt-1 text-meta text-texto-2">Excel o CSV con una columna de radicados.</p>
      <label
        htmlFor={id}
        className="mt-2 flex min-h-fila cursor-pointer items-center gap-2 rounded-sello border border-dashed border-control bg-hoja px-4 py-3 text-ui font-medium text-texto hover:bg-hoja-2 focus-within:anillo-foco"
      >
        <IconoSubir className="size-4 shrink-0" />
        Elegir archivo (.xlsx o .csv)
        <input id={id} type="file" accept=".xlsx,.xls,.csv" className="sr-only" onChange={(e) => setArchivo(e.target.files?.[0]?.name ?? null)} />
      </label>
      {archivo ? (
        <p role="status" className="mt-2 text-meta text-texto">
          Eligió <span className="font-medium">{archivo}</span>. En este prototipo la lectura de hojas de cálculo no está activa y el archivo no sale de su equipo.
        </p>
      ) : null}
    </div>
  );
}

interface Resultado {
  ok: boolean;
  mensaje?: string;
  encontrado?: boolean;
  radicado?: string;
  consultado?: string;
  fuente?: string;
  enlace?: string;
  reservado?: boolean;
  despacho?: string | null;
  departamento?: string | null;
  tipo?: string | null;
  clase?: string | null;
  fechaRadicacion?: string | null;
  ultimaActuacion?: string | null;
  totalActuaciones?: number;
  actuaciones?: {
    orden: number | null;
    fecha: string | null;
    tipo: string | null;
    anotacion: string | null;
    inicioTermino: string | null;
    finTermino: string | null;
    conDocumentos: boolean;
  }[];
}

function f(v?: string | null) {
  if (!v) return "Sin dato";
  const dd = new Date(v);
  return Number.isNaN(dd.getTime()) ? v : fecha(v.length >= 10 ? v.slice(0, 10) : v);
}

const CPNU = "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion";

export function ConsultaEnVivo() {
  const id = useId();
  const [radicado, setRadicado] = useState("");
  const [estado, setEstado] = useState<"inicio" | "cargando" | "listo">("inicio");
  const [res, setRes] = useState<Resultado | null>(null);
  const [errorCampo, setErrorCampo] = useState<string | null>(null);

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    const dd = soloDigitos(radicado);
    if (dd.length !== 23) {
      setErrorCampo(`El radicado debe tener 23 dígitos. Usted escribió ${dd.length}.`);
      return;
    }
    setErrorCampo(null);
    setEstado("cargando");
    setRes(null);
    try {
      const r = await fetch("/api/consulta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ radicado: dd }),
      });
      setRes((await r.json()) as Resultado);
    } catch {
      setRes({ ok: false, mensaje: "No hay conexión con el servidor de la demostración. Revise su conexión e intente de nuevo." });
    }
    setEstado("listo");
  }

  return (
    <div>
      <form onSubmit={consultar} noValidate>
        <label htmlFor={id} className="block text-ui font-semibold text-texto">
          Radicado de 23 dígitos
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            value={radicado}
            onChange={(e) => setRadicado(e.target.value)}
            aria-invalid={errorCampo ? true : undefined}
            aria-describedby={errorCampo ? `${id}-error` : `${id}-ayuda`}
            placeholder="11001310301220259045600"
            className="min-h-12 flex-1 rounded-sello border border-control bg-hoja px-3 font-mono text-cuerpo text-texto placeholder:text-texto-2 aria-invalid:border-falla-grafico"
          />
          <button
            type="submit"
            disabled={estado === "cargando"}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sello border border-control bg-hoja px-5 text-ui font-medium text-texto hover:bg-hoja-2 disabled:text-texto-2"
          >
            <IconoBuscar className="size-4" />
            Consultar en CPNU
          </button>
        </div>
        {errorCampo ? (
          <p id={`${id}-error`} className="mt-2 text-ui font-medium text-falla-texto">
            {errorCampo}
          </p>
        ) : (
          <p id={`${id}-ayuda`} className="mt-2 text-meta text-texto-2">
            Consulta pública. No se guarda el radicado ni la respuesta, y no se muestran las partes.
          </p>
        )}
      </form>

      <div aria-live="polite" className="mt-5">
        {estado === "cargando" ? (
          <p role="status" className="flex items-center gap-2.5 text-ui text-texto">
            <ArcoConsulta />
            Consultando CPNU, la consulta de procesos de la Rama Judicial…
          </p>
        ) : null}

        {res && !res.ok ? (
          <div className="banda-falla text-ui">
            <p className="font-semibold">{res.mensaje}</p>
            <p className="mt-1 text-texto">
              Puede consultarlo directamente en la{" "}
              <a href={CPNU} target="_blank" rel="noreferrer">
                Consulta de Procesos de la Rama Judicial<span className="sr-only">, se abre en otra pestaña</span>
              </a>{" "}
              <span className="text-texto-2">(fuente externa)</span>.
            </p>
          </div>
        ) : null}

        {res?.ok && res.encontrado === false ? (
          <p className="border-y border-filete py-3 text-ui text-texto">
            Ninguna fuente devolvió información para el radicado {formatoRadicado(res.radicado ?? "")}. Verifique el número. Si es de lo contencioso
            administrativo, consulte en SAMAI.
          </p>
        ) : null}

        {res?.ok && res.encontrado ? (
          <article className="border-t-2 border-filete-fuerte bg-hoja px-4 py-5 sm:px-6">
            <p className="font-mono text-ui font-medium text-texto-titular">{formatoRadicado(res.radicado ?? "")}</p>
            <p className="titular mt-1 text-titulo-3">{res.despacho ?? "Despacho sin dato"}</p>
            <p className="text-ui text-texto-2">{[res.tipo, res.clase, res.departamento].filter(Boolean).join(". ")}</p>
            <dl className="cifras mt-4 grid grid-cols-2 gap-3 border-t border-filete pt-3">
              <div>
                <dt className="text-meta text-texto-2">Radicación</dt>
                <dd className="text-ui text-texto">{f(res.fechaRadicacion)}</dd>
              </div>
              <div>
                <dt className="text-meta text-texto-2">Última actuación</dt>
                <dd className="text-ui text-texto">{f(res.ultimaActuacion)}</dd>
              </div>
            </dl>
            {res.reservado ? <p className="mt-3 text-ui text-texto">Este proceso es reservado: la fuente no publica sus actuaciones.</p> : null}
            {res.actuaciones?.length ? (
              <>
                <h3 className="mt-6 text-ui font-semibold text-texto">
                  Actuaciones
                  {res.totalActuaciones && res.totalActuaciones > res.actuaciones.length ? ` (primeras ${res.actuaciones.length} de ${res.totalActuaciones})` : ""}
                </h3>
                <ol className="mt-2 border-t border-filete">
                  {res.actuaciones.map((a, i) => (
                    <li key={`${a.orden ?? i}-${i}`} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 border-b border-filete py-2.5">
                      <span className="cifras text-meta text-texto-2">{f(a.fecha)}</span>
                      <div className="min-w-0">
                        <p className="text-ui font-medium text-texto">{a.tipo ?? "Actuación"}</p>
                        {a.anotacion ? <p className="mt-0.5 font-display text-ui text-texto">{a.anotacion}</p> : null}
                        {a.inicioTermino || a.finTermino ? (
                          <p className="cifras mt-0.5 text-meta text-texto-2">
                            Término publicado por la fuente: del {f(a.inicioTermino)} al {f(a.finTermino)}. Atalaya lo transcribe; no lo calcula.
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            <p className="mt-4 border-t border-dashed border-filete pt-3 text-meta text-texto-2">
              <span className="sigla text-texto-titular">CPNU</span> · Consultado {res.consultado ? fechaHora(res.consultado) : ""} ·{" "}
              {res.enlace ? (
                <a href={res.enlace} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
                  Ver actuación original
                  <IconoExterno className="size-3" />
                  <span className="sr-only">, se abre en otra pestaña</span>
                </a>
              ) : null}{" "}
              (fuente externa)
            </p>
          </article>
        ) : null}
      </div>
    </div>
  );
}
