import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
      <h1 className="font-serif text-[2.25rem] leading-tight tracking-tight text-tinta">No encontramos esa página</h1>
      <p className="mt-2 text-lg text-pizarra">Puede que el proceso no esté registrado en esta demostración.</p>
      <Link href="/bandeja" className="mt-6 inline-flex min-h-12 items-center rounded-md bg-notarial px-5 font-semibold text-white no-underline hover:bg-notarial-hondo">
        Ir a la bandeja
      </Link>
    </div>
  );
}
