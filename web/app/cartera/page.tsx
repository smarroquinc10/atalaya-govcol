import type { Metadata } from "next";
import Link from "next/link";
import { CarteraLocal } from "@/components/CarteraLocal";
import { PROCESOS } from "@/data/demo";
import { TableroCartera } from "@/components/TableroCartera";
export const metadata: Metadata = { title: "Mi cartera" };
export default function Cartera() {
  return <div className="mx-auto max-w-pagina px-4 py-8 sm:px-6"><h1 className="titular text-titulo-1">Mi cartera</h1><p className="mt-3 text-ui">Los datos guardados permanecen en este navegador. Exporte su cartera para conservar una copia; borrar los datos del navegador elimina lo guardado.</p><TableroCartera /><CarteraLocal /><h2 className="titular mt-10 text-titulo-2">Procesos ficticios de ejemplo</h2><ul className="mt-4">{PROCESOS.map(p => <li key={p.id} className="border-b border-filete py-2"><Link className="inline-flex min-h-fila items-center text-ui" href={`/proceso/${p.id}`}>{p.alias}</Link><p className="break-all font-mono text-meta">{p.radicado}</p></li>)}</ul></div>;
}
