import { resolve } from "node:path";
import { crearCupo } from "./cupo-servidor";
import { crearServicioConsulta, limiteConfigurado } from "./consulta-servidor";

/** Se instancia al atender la petición: importar o compilar no consume cupo ni abre una base. */
export function servicioConfigurado() {
  const limiteDia = limiteConfigurado(process.env.ATALAYA_LIMITE_DIA, 20);
  const limiteIp = limiteConfigurado(process.env.ATALAYA_LIMITE_IP, 20);
  return crearServicioConsulta({ clave: process.env.CROMA_API_KEY, limiteLote: limiteConfigurado(process.env.ATALAYA_LIMITE_LOTE, 20, 50), limiteDia, limiteIp }, {
    fetch,
    reservar: async (ip, n) => {
      // En producción se exige un volumen persistente; nunca se cae a un contador en memoria.
      if (process.env.NODE_ENV === "production" && !process.env.ATALAYA_CUPO_DB) throw new Error("Cupo persistente no configurado");
      const cupo = crearCupo(process.env.ATALAYA_CUPO_DB ?? resolve(".atalaya", "cupo.sqlite"), limiteDia, limiteIp);
      try { return await cupo.reservar(ip, n); } finally { cupo.cerrar(); }
    },
  });
}
