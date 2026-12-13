import { resolve } from "node:path";
import { crearCupo } from "./cupo-servidor";
import { crearServicioConsulta, limiteConfigurado } from "./consulta-servidor";

/** Se instancia al atender la petición: importar o compilar no consume cupo ni abre una base. */
export function servicioConfigurado() {
  const limiteDia = limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 20);
  const limiteIp = limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20);
  return crearServicioConsulta({ clave: process.env.CROMA_API_KEY, limiteLote: limiteConfigurado(process.env.ATALAYA_LIMITE_LOTE, 20, 50), limiteDia, limiteIp }, {
    fetch,
    reservar: reservarCupoConfigurado,
  });
}

export async function reservarCupoConfigurado(ip: string, n: number) {
  if (process.env.NODE_ENV === "production" && !process.env.ATALAYA_CUPO_DB) throw new Error("Cupo persistente no configurado");
  const cupo = crearCupo(process.env.ATALAYA_CUPO_DB ?? resolve(".atalaya", "cupo.sqlite"), limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 20), limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20));
  try { return await cupo.reservar(ip, n); } finally { cupo.cerrar(); }
}
