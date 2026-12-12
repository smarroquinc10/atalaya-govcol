import type { Metadata } from "next";
import AgendaVista from "@/components/AgendaVista";
export const metadata: Metadata = { title: "Agenda" };
export default function Agenda() { return <AgendaVista />; }
