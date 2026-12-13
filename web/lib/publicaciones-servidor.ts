import { load } from 'cheerio';
import { enlacePublicaciones } from './publicaciones';
import { oficial } from './seguridad-consulta';
import {fechaValida} from './fechas';
import {EntradaInvalida} from './entrada-consulta';

const HOST = 'https://publicacionesprocesales.ramajudicial.gov.co';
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
export function coincideDocumento(nombre:string,radicado:string):boolean {
  return coincidenciaDocumento(nombre,radicado)!==null;
}
function enlace(href: string | undefined, base: string) {
  if (!href) return null;
  try {const u=new URL(href,base);return u.origin===HOST && oficial(u.href) ? u.href : null;}
  catch {return null;}
}
export async function htmlPublico(url: string): Promise<string> {
  if (new URL(url).origin!==HOST) throw Error('Enlace ajeno al portal');
  const r=await fetch(url,{headers:{'User-Agent':'AtalayaGovCol/1.0 consulta publica'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw Error('El portal no respondió');
  const lector=r.body?.getReader(); if (!lector) throw Error('Respuesta vacía');
  const decoder=new TextDecoder(); let texto=''; let bytes=0;
  try { while(true) {const {done,value}=await lector.read();if(done)return texto+decoder.decode();bytes+=value.byteLength;if(bytes>4*1024*1024){await lector.cancel();throw Error('Respuesta demasiado grande');}texto+=decoder.decode(value,{stream:true});} } finally {lector.releaseLock();}
}
export function listadoEstados(html: string, base: string) {
  const $=load(html); const unicos=new Map<string,{url:string;titulo:string;fechaPublicacion:string|null}>();let omitidos=0;
  $('table a[href*="articleId="]').each((_,a)=>{
    const url=enlace($(a).attr('href'),base); const fila=$(a).closest('tr').text().replace(/\s+/g,' ').trim();
    if(url) unicos.set(url,{url,titulo:fila,fechaPublicacion:fila.match(/\d{4}-\d{2}-\d{2}/)?.[0]??null});
    else omitidos++;
  });
  if (!unicos.size && !omitidos && !$.text().includes('No se encontraron publicaciones procesales')) throw Error('No se pudo leer el listado');
  const siguiente=$('a').toArray().find(a=>$(a).text().trim()==='Siguiente' && !$(a).parent().hasClass('disabled') && !$(a).hasClass('disabled') && $(a).attr('aria-disabled')!=='true');
  const destino=siguiente?enlace($(siguiente).attr('href'),base):null;
  return {estados:[...unicos.values()],siguiente:destino,parcial:omitidos>0 || (!!siguiente && !destino)};
}
function fechaEstado(titulo: string): string | null {
  const meses=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const m=titulo.toLowerCase().match(/(\d{1,2}) de (\w+) de (\d{4})/);
  const mes=m?meses.indexOf(m[2])+1:0;
  return m&&mes?`${m[3]}-${String(mes).padStart(2,'0')}-${m[1].padStart(2,'0')}`:null;
}
export function documentosEstado(html: string, url: string) {
  const $=load(html); const tabla=$('table[id^="tabla-docs"]');
  if(!tabla.length) throw Error('No se pudo leer; abrir en fuente oficial');
  return tabla.find('a[href]').toArray().flatMap(a=>{
    const destino=enlace($(a).attr('href'),url); if(!destino)return [];
    return [{nombre:$(a).text().trim(),url:destino,fecha:$(a).closest('tr').text().match(/\d{4}-\d{2}-\d{2}/)?.[0]??null,lectura:'enlace_oficial'}];
  });
}
async function leerEstado(entrada:{url:string;titulo:string;fechaPublicacion:string|null},radicado:string,despacho:string,leer:typeof htmlPublico) {
      try {
      const html=await leer(entrada.url);const $=load(html);const titulo=$('h1,h2,h3').text()||entrada.titulo;
      const documentos=documentosEstado(html,entrada.url);
      const coincidencias=documentos.flatMap(d=>{const certeza=coincidenciaDocumento(d.nombre,radicado,despacho);return certeza?[{...d,certeza}]:[];});
      const parcial=$('table[id^="tabla-docs"] a[href]').length>documentos.length;
      const nota=coincidencias.length?'Coincidencia por número: '+coincidencias.map(c=>c.certeza).join('; ')+'. Verifique el contenido del documento.':'No encontramos el nombre de su proceso en los archivos; revise los documentos del estado';
      return ({...entrada,titulo,numero:titulo.match(/No\.?\s*(\d+)/i)?.[1]??'',fechaEstado:fechaEstado(titulo),documentos,coincidencias,parcial,nota:parcial?'Resultado parcial: se omitieron enlaces no válidos o ajenos al portal. '+nota:nota});
      } catch {
        return ({...entrada,numero:entrada.titulo.match(/No\.?\s*(\d+)/i)?.[1]??'',fechaEstado:fechaEstado(entrada.titulo),documentos:[],coincidencias:[],parcial:true,lectura:'no_se_pudo_leer',nota:'Resultado parcial: No se pudo leer; abrir en fuente oficial'});
      }
}
export function validarPublicaciones(despacho:string,fecha:string,radicado:string) {
  if(!/^\d{12}$/.test(despacho)||!/^\d{23}$/.test(radicado)||!fechaValida(fecha))throw new EntradaInvalida('Filtros no válidos');
}
type EstadoLeido=Awaited<ReturnType<typeof leerEstado>>;
function lecturaParcial(parcial:boolean,url:string|null,estados:EstadoLeido[]):boolean {
  return parcial || !!url || estados.some(e=>e.parcial);
}
function listaParcial(lista:ReturnType<typeof listadoEstados>,disponibles:number):boolean {
  return lista.parcial || lista.estados.length>disponibles;
}
export async function consultarPublicaciones(despacho: string, fecha: string, radicado: string, leer=htmlPublico) {
  validarPublicaciones(despacho,fecha,radicado);
  const consulta=enlacePublicaciones(despacho,fecha); const estados:EstadoLeido[]=[]; const vistas=new Set<string>(); let url: string|null=consulta;let parcial=false;
  while(url && vistas.size<10 && estados.length<50) {
    if(vistas.has(url)){parcial=true;break;}vistas.add(url);
    const lista=listadoEstados(await leer(url),url);
    const disponibles=50-estados.length;
    parcial ||= listaParcial(lista,disponibles);
    for(const entrada of lista.estados.slice(0,disponibles))estados.push(await leerEstado(entrada,radicado,despacho,leer));
    url=lista.siguiente;
  }
  parcial=lecturaParcial(parcial,url,estados);
  return {despacho,consulta,consultado:new Date().toISOString(),estados,parcial,mensaje:parcial?'Resultado parcial: hay páginas, estados o documentos que no se pudieron consultar. Abra la fuente oficial.':'Consulta completada'};
}
