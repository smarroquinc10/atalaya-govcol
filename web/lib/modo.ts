interface ProcesoConModo { resultado?: { demostracion?: boolean; enlace?: string | null } }
export function esDemostracion(p: ProcesoConModo) {
  return p.resultado?.demostracion === true || p.resultado?.enlace === "https://example.com/expediente";
}
export function procesosDelModo<T extends ProcesoConModo>(procesos: T[]): T[] {
  const consultas = procesos.filter(p => !esDemostracion(p));
  return consultas.length ? consultas : procesos;
}
