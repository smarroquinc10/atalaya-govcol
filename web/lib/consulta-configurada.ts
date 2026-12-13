import { resolve } from "node:path";
import { crearCupo } from "./cupo-servidor";
import { crearServicioConsulta, limiteConfigurado } from "./consulta-servidor";
import { hoyBogota } from "./fechas";

/** Se instancia al atender la petición: importar o compilar no consume cupo ni abre una base. */
export function servicioConfigurado() {
  const limiteDia = limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 20);
  const limiteIp = limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20);
  return crearServicioConsulta({ clave: process.env.CROMA_API_KEY, limiteLote: limiteConfigurado(process.env.ATALAYA_LIMITE_LOTE, 20, 50), limiteDia, limiteIp }, {
    fetch,
    reservar: reservarCupoConfigurado,
  });
}

// Cupo en memoria de la instancia: respaldo para la demostración cuando no hay base persistente.
// Limitación conocida: cada instancia lleva su propio conteo; con la base persistente (ATALAYA_CUPO_DB) el conteo es único.
// Límites acordados para la demostración: 20 por IP y 150 por día.
const memoria = new Map<string, number>();
function reservarEnMemoria(ip: string, n: number): boolean {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const dia = hoyBogota();
  const limiteDia = limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 150);
  const limiteIp = limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20);
  for (const k of memoria.keys()) if (!k.startsWith(dia)) memoria.delete(k);
  const kDia = `${dia}|total`, kIp = `${dia}|${ip}`;
  const total = memoria.get(kDia) ?? 0, propio = memoria.get(kIp) ?? 0;
  if (total + n > limiteDia || propio + n > limiteIp) return false;
  memoria.set(kDia, total + n); memoria.set(kIp, propio + n);
  return true;
}

export async function reservarCupoConfigurado(ip: string, n: number) {
  if (!process.env.ATALAYA_CUPO_DB && (process.env.NODE_ENV === "production" || process.env.VERCEL)) return reservarEnMemoria(ip, n);
  const cupo = crearCupo(process.env.ATALAYA_CUPO_DB ?? resolve(".atalaya", "cupo.sqlite"), limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 20), limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20));
  try { return await cupo.reservar(ip, n); } finally { cupo.cerrar(); }
}

/** Lectura sin reserva: permite detener una carga antes de enviar solicitudes rechazadas. */
export function cupoDisponibleConfigurado(ip: string): number {
  if (!process.env.ATALAYA_CUPO_DB && (process.env.NODE_ENV === "production" || process.env.VERCEL)) {
    const dia = hoyBogota();
    const global = limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 150) - (memoria.get(`${dia}|total`) ?? 0);
    const propio = limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20) - (memoria.get(`${dia}|${ip}`) ?? 0);
    return Math.max(0, Math.min(global, propio));
  }
  const cupo = crearCupo(process.env.ATALAYA_CUPO_DB ?? resolve(".atalaya", "cupo.sqlite"), limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 20), limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20));
  try { return cupo.disponible(ip); } finally { cupo.cerrar(); }
}
