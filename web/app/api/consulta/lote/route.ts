import { servicioConfigurado } from "@/lib/consulta-configurada";
export const maxDuration=60;
export async function POST(request:Request) { return servicioConfigurado().lote(request); }
