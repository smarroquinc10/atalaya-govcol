import {load} from 'cheerio';
function enlaceDocumentoSamai(href:string|undefined,pagina:string) {
  if(!href)return pagina;
  try {
    const u=new URL(href,pagina);
    return u.origin==='https://samai.consejodeestado.gov.co'&&!u.username&&!u.password&&/\.pdf$/i.test(u.pathname)?u.href:pagina;
  }catch{return pagina;}
}
export function confirmarRadicadoSamai(html: string, radicado: string) {
  const $=load(html);
  $('script,style,input,textarea,[hidden]').remove();
  const valores=$('[id*="Radicado"], [id*="radicado"], [id*="Radicacion"]').toArray()
    .flatMap(e=>$(e).text().match(/(?<!\d)\d(?:[\s.-]*\d){22}(?![\s.-]*\d)/g)??[])
    .map(v=>v.replace(/\D/g,''));
  if(!valores.length || valores.some(v=>v!==radicado))throw Error('No se confirmó el radicado en la fuente');
}
export function urlDocumentosSamai(valor: string) {
  const u=new URL(valor);
  if(u.origin!=='https://samai.consejodeestado.gov.co'||u.pathname!=='/PaginasTransversales/DocumentosExpediente.aspx')throw Error('Página documental no válida');
  return u.href;
}
export function documentosSamai(html: string, pagina: string) {
  const url=urlDocumentosSamai(pagina); const $=load(html);
  if(!/Nivel de Acceso\s+P[ÚU]BLICO/i.test($.text()))throw Error('No se confirmó el nivel público');
  return $('a[id*="DocumentoLinkButton"]').toArray().map(a=>({nombre:$(a).text().trim(),fecha:$(a).parent().text().match(/\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/)?.[0]??null,url:enlaceDocumentoSamai($(a).attr('href'),url)}));
}
