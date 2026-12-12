const PORTAL = "https://publicacionesprocesales.ramajudicial.gov.co";
// Parámetros emitidos por el formulario público, comprobados el 12 de diciembre de 2026.
const PORTLET = "co_com_avanti_efectosProcesales_PublicacionesEfectosProcesalesPortletV2_INSTANCE_BIyXQFHVaYaq";
export function enlacePublicaciones(despacho: string, fecha?: string | null): string {
  const url = new URL("/web/publicaciones-procesales/inicio", PORTAL);
  url.searchParams.set("p_p_id", PORTLET);
  url.searchParams.set("p_p_lifecycle", "0");
  url.searchParams.set("p_p_state", "normal");
  url.searchParams.set("p_p_mode", "view");
  const ns = `_${PORTLET}_`;
  url.searchParams.set(`${ns}action`, "busqueda");
  if (/^\d{12}$/.test(despacho)) url.searchParams.set(`${ns}idDespacho`, despacho);
  const dia = fecha?.slice(0, 10);
  if (dia && /^\d{4}-\d{2}-\d{2}$/.test(dia)) {
    url.searchParams.set(`${ns}fechaInicio`, dia);
    url.searchParams.set(`${ns}fechaFin`, dia);
  }
  return url.toString();
}
