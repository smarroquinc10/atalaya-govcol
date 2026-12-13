import {load} from 'cheerio';
export function urlDocumentosSamai(valor: string) {
  const u=new URL(valor);
  if(u.origin!=='https://samai.consejodeestado.gov.co'||u.pathname!=='/PaginasTransversales/DocumentosExpediente.aspx')throw Error('Página documental no válida');
  return u.href;
}
export function documentosSamai(html: string, pagina: string) {
  const url=urlDocumentosSamai(pagina); const $=load(html);
  if(!/Nivel de Acceso\s+P[ÚU]BLICO/i.test($.text()))throw Error('No se confirmó el nivel público');
  return $('a[id*="DocumentoLinkButton"]').toArray().map(a=>({nombre:$(a).text().trim(),fecha:$(a).parent().text().match(/\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/)?.[0]??null,url}));
}
