"use client";

import { useId, useMemo, useState } from "react";
import { esRadicadoValido, fecha, fechaHora, formatoRadicado, soloDigitos } from "@/lib/formato";
import { IconoBuscar, IconoCheck, IconoExterno, IconoFallo, IconoInfo, IconoSubir } from "./Iconos";

const EJEMPLO = "11001-31-03-012-2025-90456-00\n05001310500420249011200\n7600133330072025907";

export function PegarRadicados() {
  const id = useId();
  const [texto, setTexto] = useState("");
  const [enviado, setEnviado] = useState(false);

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
      <label htmlFor={id} className="block font-semibold text-tinta">
        Pega tus radicados
      </label>
      <p id={`${id}-ayuda`} className="mt-1 text-[0.95rem] text-pizarra">
        Uno por línea. Puedes copiarlos con o sin guiones; cada uno debe tener 23 dígitos.
      </p>
      <textarea
        id={id}
        aria-describedby={`${id}-ayuda`}
        rows={6}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setEnviado(false);
        }}
        placeholder={EJEMPLO}
        className="cifras mt-3 w-full rounded-lg border border-linea bg-papel px-3 py-2.5 text-base text-tinta placeholder:text-pizarra/70 focus:border-notarial"
      />

      {lineas.length ? (
        <div className="mt-4 space-y-3" aria-live="polite">
          <p className="flex items-center gap-2 font-medium text-tinta">
            <IconoCheck className="shrink-0 text-notarial" />
            {unicos.length} {unicos.length === 1 ? "radicado listo" : "radicados listos"} para seguir
            {validos.length > unicos.length ? <span className="font-normal text-pizarra">(quitamos {validos.length - unicos.length} repetidos)</span> : null}
          </p>
          {unicos.length ? (
            <ul className="cifras grid gap-1 text-[0.95rem] text-tinta sm:grid-cols-2">
              {unicos.map((r) => (
                <li key={r}>{formatoRadicado(r)}</li>
              ))}
            </ul>
          ) : null}
          {invalidos.length ? (
            <div className="rounded-lg border border-lacre/25 bg-lacre-claro px-3 py-2.5">
              <p className="flex items-center gap-2 font-medium text-lacre">
                <IconoFallo className="shrink-0" />
                {invalidos.length} {invalidos.length === 1 ? "línea no es un radicado válido" : "líneas no son radicados válidos"}
              </p>
              <ul className="cifras mt-1 space-y-0.5 pl-7 text-[0.95rem] text-tinta">
                {invalidos.map((l, i) => (
                  <li key={`${l}-${i}`}>
                    {l} <span className="text-pizarra">({soloDigitos(l).length} dígitos)</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        disabled={!unicos.length}
        onClick={() => setEnviado(true)}
        className="mt-5 inline-flex min-h-12 items-center rounded-md bg-notarial px-5 font-semibold text-white hover:bg-notarial-hondo disabled:cursor-not-allowed disabled:bg-linea disabled:text-pizarra"
      >
        {unicos.length ? `Seguir ${unicos.length} ${unicos.length === 1 ? "proceso" : "procesos"}` : "Seguir procesos"}
      </button>
      {enviado ? (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-lg bg-notarial-claro px-3 py-2.5 text-[0.95rem] text-notarial-hondo">
          <IconoInfo className="mt-0.5 shrink-0" />
          En esta demostración no se guardan radicados. En el servicio, aparecerían en tu bandeja desde la próxima consulta.
        </p>
      ) : null}
    </div>
  );
}

export function SubirHoja() {
  const id = useId();
  const [archivo, setArchivo] = useState<string | null>(null);
  return (
    <div>
      <p className="font-semibold text-tinta">O sube la hoja de cálculo que ya usas</p>
      <p className="mt-1 text-[0.95rem] text-pizarra">Excel o CSV con una columna de radicados. Las demás columnas se ignoran.</p>
      <label
        htmlFor={id}
        className="mt-3 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-pizarra/50 bg-papel px-4 py-5 text-center hover:border-notarial focus-within:border-notarial"
      >
        <IconoSubir className="text-[22px] text-notarial" />
        <span className="font-medium text-tinta">Elegir archivo</span>
        <span className="text-sm text-pizarra">.xlsx o .csv</span>
        <input
          id={id}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="sr-only"
          onChange={(e) => setArchivo(e.target.files?.[0]?.name ?? null)}
        />
      </label>
      {archivo ? (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-lg bg-ambar-claro px-3 py-2.5 text-[0.95rem] text-ambar">
          <IconoInfo className="mt-0.5 shrink-0" />
          <span>
            Recibimos <strong className="font-semibold">{archivo}</strong>. En este prototipo la lectura de hojas de cálculo aún no está activa y el archivo no sale de tu equipo. Por ahora, pega los radicados arriba.
          </span>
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
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : fecha(v.length >= 10 ? v.slice(0, 10) : v);
}

export function ConsultaEnVivo() {
  const id = useId();
  const [radicado, setRadicado] = useState("");
  const [estado, setEstado] = useState<"inicio" | "cargando" | "listo">("inicio");
  const [res, setRes] = useState<Resultado | null>(null);
  const [errorCampo, setErrorCampo] = useState<string | null>(null);

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    const d = soloDigitos(radicado);
    if (d.length !== 23) {
      setErrorCampo(`El radicado debe tener 23 dígitos. Escribiste ${d.length}.`);
      return;
    }
    setErrorCampo(null);
    setEstado("cargando");
    setRes(null);
    try {
      const r = await fetch("/api/consulta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ radicado: d }),
      });
      setRes((await r.json()) as Resultado);
    } catch {
      setRes({ ok: false, mensaje: "No hubo conexión con el servidor de la demostración. Revisa tu conexión e intenta de nuevo." });
    }
    setEstado("listo");
  }

  return (
    <div>
      <form onSubmit={consultar} noValidate>
        <label htmlFor={id} className="block font-semibold text-tinta">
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
            placeholder="11001-31-03-012-2025-90456-00"
            className="cifras min-h-12 flex-1 rounded-lg border border-linea bg-papel px-3 text-base text-tinta placeholder:text-pizarra/70 focus:border-notarial aria-invalid:border-lacre"
          />
          <button
            type="submit"
            disabled={estado === "cargando"}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-notarial px-5 font-semibold text-white hover:bg-notarial-hondo disabled:opacity-70"
          >
            <IconoBuscar className="text-[18px]" />
            {estado === "cargando" ? "Consultando…" : "Consultar"}
          </button>
        </div>
        {errorCampo ? (
          <p id={`${id}-error`} className="mt-2 flex items-center gap-2 text-[0.95rem] font-medium text-lacre">
            <IconoFallo className="shrink-0" />
            {errorCampo}
          </p>
        ) : (
          <p id={`${id}-ayuda`} className="mt-2 text-sm text-pizarra">
            Consulta pública. No se guarda el radicado ni la respuesta, y no se muestran las partes.
          </p>
        )}
      </form>

      <div aria-live="polite" className="mt-5">
        {res && !res.ok ? (
          <div className="rounded-lg border border-ambar/30 bg-ambar-claro px-4 py-3 text-ambar">
            <p className="flex items-start gap-2 font-semibold">
              <IconoInfo className="mt-0.5 shrink-0" />
              {res.mensaje}
            </p>
            <p className="mt-1 pl-7 text-[0.95rem]">
              Puedes consultarlo directamente en la{" "}
              <a href="https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion" target="_blank" rel="noreferrer" className="font-semibold underline">
                Consulta de Procesos de la Rama Judicial
              </a>
              .
            </p>
          </div>
        ) : null}

        {res?.ok && res.encontrado === false ? (
          <p className="flex items-start gap-2 rounded-lg border border-linea bg-papel px-4 py-3 text-tinta">
            <IconoInfo className="mt-0.5 shrink-0 text-pizarra" />
            La fuente no tiene registrado el radicado {formatoRadicado(res.radicado ?? "")}. Revisa los dígitos o consulta en SAMAI si es de lo contencioso administrativo.
          </p>
        ) : null}

        {res?.ok && res.encontrado ? (
          <article className="rounded-xl border border-linea bg-papel p-4 sm:p-5">
            <p className="cifras font-semibold tracking-wide text-tinta">{formatoRadicado(res.radicado ?? "")}</p>
            <p className="mt-0.5 text-lg font-semibold text-tinta">{res.despacho ?? "Despacho sin dato"}</p>
            <p className="text-[0.95rem] text-pizarra">{[res.tipo, res.clase, res.departamento].filter(Boolean).join(". ")}</p>
            <dl className="cifras mt-3 grid grid-cols-2 gap-3 text-[0.95rem]">
              <div>
                <dt className="text-sm text-pizarra">Radicación</dt>
                <dd className="text-tinta">{f(res.fechaRadicacion)}</dd>
              </div>
              <div>
                <dt className="text-sm text-pizarra">Última actuación</dt>
                <dd className="text-tinta">{f(res.ultimaActuacion)}</dd>
              </div>
            </dl>
            {res.reservado ? (
              <p className="mt-3 text-[0.95rem] text-ambar">Este proceso es reservado: la fuente no publica sus actuaciones.</p>
            ) : null}
            {res.actuaciones?.length ? (
              <>
                <h3 className="mt-5 font-semibold text-tinta">
                  Actuaciones{res.totalActuaciones && res.totalActuaciones > res.actuaciones.length ? ` (primeras ${res.actuaciones.length} de ${res.totalActuaciones})` : ""}
                </h3>
                <ol className="mt-2 divide-y divide-linea-suave">
                  {res.actuaciones.map((a, i) => (
                    <li key={`${a.orden ?? i}-${i}`} className="py-2.5">
                      <p className="font-medium text-tinta">
                        <span className="cifras text-pizarra">{f(a.fecha)}. </span>
                        {a.tipo ?? "Actuación"}
                      </p>
                      {a.anotacion ? <p className="mt-0.5 font-serif text-tinta/90">{a.anotacion}</p> : null}
                      {a.inicioTermino || a.finTermino ? (
                        <p className="cifras mt-0.5 text-sm text-pizarra">
                          Término según la fuente: {f(a.inicioTermino)} a {f(a.finTermino)}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            <div className="mt-4 rounded-md border border-linea-suave bg-piedra/60 px-3 py-2 text-[0.8125rem] text-pizarra">
              Fuente: <span className="font-semibold text-tinta">{res.fuente}</span>, consultada el{" "}
              <span className="cifras">{res.consultado ? fechaHora(res.consultado) : ""}</span>.{" "}
              {res.enlace ? (
                <a href={res.enlace} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-notarial underline">
                  Ver original
                  <IconoExterno className="text-[13px]" />
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
              ) : null}
            </div>
          </article>
        ) : null}
      </div>
    </div>
  );
}
