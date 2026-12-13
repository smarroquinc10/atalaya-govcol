import type { Metadata } from "next";
import { CarteraLocal } from "@/components/CarteraLocal";
import { TableroCartera } from "@/components/TableroCartera";
export const metadata: Metadata = { title: "Mi cartera" };
export default function Cartera() {
  return <div className="mx-auto max-w-pagina px-4 py-8 sm:px-6"><h1 className="titular text-titulo-1">Mi cartera</h1><p className="mt-3 text-ui">Los datos guardados permanecen en este navegador. Exporte su cartera para conservar una copia; borrar los datos del navegador elimina lo guardado.</p><TableroCartera /><CarteraLocal /></div>;
}
