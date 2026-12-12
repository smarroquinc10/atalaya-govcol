import type { Metadata } from "next";
import { FeedInicio } from "@/components/FeedInicio";
import { RevisionDemo } from "@/components/RevisionDemo";
export const metadata: Metadata = { title: "Bandeja: hoy y mis procesos" };
export default function Bandeja() { return <FeedInicio revision={<RevisionDemo />} />; }
