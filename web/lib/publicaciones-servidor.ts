import { load } from 'cheerio';
import { enlacePublicaciones } from './publicaciones';
import { oficial } from './seguridad-consulta';

const HOST = 'https://publicacionesprocesales.ramajudicial.gov.co';
export function coincideDocumento(nombre: string, radicado: string): boolean {
  const anio=radicado.slice(12,16), consecutivo=Number(radicado.slice(16,21));
  const pares=[...nombre.matchAll(/(?<!\d)(20\d{2})[.\s-]*(\d{1,5})(?!\d)/g)];
  const inversos=[...nombre.matchAll(/(?<!\d)(\d{1,5})[.\s-]+(20\d{2})(?!\d)/g)];
  return pares.some(m=>m[1]===anio && Number(m[2])===consecutivo) || inversos.some(m=>m[2]===anio && Number(m[1])===consecutivo);
}
function enlace(href: string | undefined, base: string) {
  if (!href) return null;
  const u=new URL(href,base);
  return u.origin===HOST && oficial(u.href) ? u.href : null;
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
  const $=load(html); const unicos=new Map<string,{url:string;titulo:string;fechaPublicacion:string|null}>();
  $('table a[href*="articleId="]').each((_,a)=>{
    const url=enlace($(a).attr('href'),base); const fila=$(a).closest('tr').text().replace(/\s+/g,' ').trim();
    if(url) unicos.set(url,{url,titulo:fila,fechaPublicacion:fila.match(/\d{4}-\d{2}-\d{2}/)?.[0]??null});
  });
  if (!unicos.size && !$.text().includes('No se encontraron publicaciones procesales')) throw Error('No se pudo leer el listado');
  const siguiente=$('a[href]').toArray().find(a=>$(a).text().trim()==='Siguiente' && !$(a).parent().hasClass('disabled'));
  return {estados:[...unicos.values()],siguiente:siguiente?enlace($(siguiente).attr('href'),base):null};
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
async function leerEstado(entrada:{url:string;titulo:string;fechaPublicacion:string|null},radicado:string,leer:typeof htmlPublico) {
      try {
      const html=await leer(entrada.url);const $=load(html);const titulo=$('h1,h2,h3').text()||entrada.titulo;
      const documentos=documentosEstado(html,entrada.url);const coincidencias=documentos.filter(d=>coincideDocumento(d.nombre,radicado));
      return ({...entrada,titulo,numero:titulo.match(/No\.?\s*(\d+)/i)?.[1]??'',fechaEstado:fechaEstado(titulo),documentos,coincidencias,nota:coincidencias.length?'Coincidencia por número; verifique el contenido del documento.':'No encontramos el nombre de su proceso en los archivos; revise los documentos del estado'});
      } catch {
        return ({...entrada,numero:entrada.titulo.match(/No\.?\s*(\d+)/i)?.[1]??'',fechaEstado:fechaEstado(entrada.titulo),documentos:[],coincidencias:[],lectura:'no_se_pudo_leer',nota:'No se pudo leer; abrir en fuente oficial'});
      }
}
export async function consultarPublicaciones(despacho: string, fecha: string, radicado: string, leer=htmlPublico) {
  if(!/^\d{12}$/.test(despacho)||!/^\d{23}$/.test(radicado)||!/^\d{4}-\d{2}-\d{2}$/.test(fecha))throw Error('Filtros no válidos');
  const consulta=enlacePublicaciones(despacho,fecha); const estados=[]; const vistas=new Set<string>(); let url: string|null=consulta;
  while(url) {
    if(vistas.has(url))throw Error('Paginación repetida');vistas.add(url);
    const lista=listadoEstados(await leer(url),url);
    for(const entrada of lista.estados)estados.push(await leerEstado(entrada,radicado,leer));
    url=lista.siguiente;
  }
  return {despacho,consulta,consultado:new Date().toISOString(),estados};
}
