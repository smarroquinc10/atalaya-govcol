import Link from "next/link";
import { BLOQUES } from "@/components/Radicado";

/*
  Página no encontrada (lenguaje.md 3.9). El motivo es el radicado vacío: siete bloques sin dígitos,
  la misma regla del registro. Dice qué pasó y a dónde volver, sin culpar a nadie.
*/
export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-pagina px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
      <div aria-hidden="true" className="flex max-w-xl gap-1.5">
        {BLOQUES.map((n, i) => (
          <div key={i} className="min-w-0" style={{ flexGrow: n, flexBasis: 0 }}>
            <div className="h-1 bg-filete-fuerte" />
            <p className="mt-2 truncate font-mono text-titulo-3 text-filete-fuerte">{"·".repeat(n)}</p>
          </div>
        ))}
      </div>
      <h1 className="titular mt-10 max-w-3xl text-titulo-1 sm:text-cifra">Esta página no existe o cambió de dirección.</h1>
      <p className="mt-4 max-w-lectura text-cuerpo text-texto-2">
        Vuelva a la bandeja de novedades. Si llegó desde el enlace de un proceso, puede que ese proceso no esté en esta demostración.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <Link
          href="/bandeja"
          className="inline-flex min-h-12 items-center justify-center rounded-sello bg-noche-2 px-6 text-cuerpo font-semibold text-noche-texto no-underline hover:bg-noche"
        >
          Ir a la bandeja
        </Link>
        <Link href="/registrar" className="inline-flex min-h-fila items-center text-ui">
          Registrar un proceso
        </Link>
      </div>
    </div>
  );
}
