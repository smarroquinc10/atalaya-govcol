const PORTAL = "https://publicacionesprocesales.ramajudicial.gov.co";
import type { ActuacionConsulta } from './cartera';

export function emparejarEstados(actos: ActuacionConsulta[]): ActuacionConsulta[] {
  return actos.map(estado=>{
    if(!/fijaci[oó]n( en)? estado/i.test(estado.tipo??'') || !estado.fecha)return estado;
    const candidatas=actos.filter(a=>a!==estado && a.codigoDespacho===estado.codigoDespacho && a.fecha && a.fecha<=estado.fecha! && /auto|sentencia/i.test(a.tipo??''));
    const fecha=candidatas.map(a=>a.fecha!).sort().at(-1);
    return {...estado,decisiones:candidatas.filter(a=>a.fecha===fecha).map(a=>({idExterno:a.idExterno,tipo:a.tipo,fecha:a.fecha})),vinculoEstimado:true};
  });
}
// Parámetros emitidos por el formulario público, comprobados el 12 de diciembre de 2026.
const PORTLET = "co_com_avanti_efectosProcesales_PublicacionesEfectosProcesalesPortletV2_INSTANCE_BIyXQFHVaYaq";
export function enlacePublicaciones(despacho: string, fecha?: string | null): string {
  const url = new URL("/web/publicaciones-procesales/inicio", PORTAL);
  url.searchParams.set("p_p_id", PORTLET);
  url.searchParams.set("p_p_lifecycle", "0");
  url.searchParams.set("p_p_state", "normal");
  url.searchParams.set("p_p_mode", "view");
  const ns = `_${PORTLET}_`;
  url.searchParams.set(`${ns}action`, "filterStructures");
  url.searchParams.set(`${ns}idStructure`, "6098957");
  url.searchParams.set(`${ns}cur`, "1");
  if (/^\d{12}$/.test(despacho)) url.searchParams.set(`${ns}idDespacho`, despacho);
  const dia = fecha?.slice(0, 10);
  if (dia && /^\d{4}-\d{2}-\d{2}$/.test(dia)) {
    url.searchParams.set(`${ns}fechaInicio`, dia);
    const siguiente = new Date(`${dia}T12:00:00Z`); siguiente.setUTCDate(siguiente.getUTCDate()+1);
    url.searchParams.set(`${ns}fechaFin`, siguiente.toISOString().slice(0,10));
  }
  return url.toString();
}

export function coincidenciaDocumento(nombre:string,radicado:string,despacho=radicado.slice(0,12)):'confirmada'|'probable, verifique'|null {
  const completos=[...nombre.matchAll(/(?<!\d)(\d{5}[.\s-]?\d{2}[.\s-]?\d{2}[.\s-]?\d{3}[.\s-]?\d{4}[.\s-]?\d{5}[.\s-]?\d{2})(?!\d)/g)].map(m=>m[1].replace(/\D/g,''));
  if(completos.length) return completos.every(r=>r===radicado && r.startsWith(despacho))?'confirmada':null;
  const codigos=[...nombre.matchAll(/(?<!\d)(\d{5}[.\s-]?\d{2}[.\s-]?\d{2}[.\s-]?\d{3})(?!\d)/g)].map(m=>m[1].replace(/\D/g,''));
  if(codigos.some(c=>c!==despacho)) return null;
  const sinFechas=nombre.replace(/(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/g,' / ');
  const anio=radicado.slice(12,16), consecutivo=Number(radicado.slice(16,21));
  const pares=[...sinFechas.matchAll(/(?<!\d)(20\d{2})[.\s-]+(\d{1,5})(?!\d)/g)];
  const inversos=[...sinFechas.matchAll(/(?<!\d)(\d{1,5})[.\s-]+(20\d{2})(?!\d)/g)];
  const coincide=pares.some(m=>m[1]===anio && Number(m[2])===consecutivo) || inversos.some(m=>m[2]===anio && Number(m[1])===consecutivo);
  if(!coincide) return null;
  return codigos.length?'confirmada':'probable, verifique';
}
