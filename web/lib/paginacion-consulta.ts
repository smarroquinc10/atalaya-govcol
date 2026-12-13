type Json = Record<string, unknown>;
const objeto = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);

function esPagina(v:unknown):v is Json & {actions:unknown[]} {
  return objeto(v) && v.found===true && Array.isArray(v.actions);
}
function limites(primera:Json) {
  const p=objeto(primera.pagination)?primera.pagination:{};
  const paginas=Number(primera.total_pages??p.total_pages??1);
  return {paginas,total:primera.total??p.total,invalida:!Number.isSafeInteger(paginas)||paginas<1||paginas>1000};
}
function paginaValida(data:unknown,radicado?:string):data is Json & {actions:unknown[]} {
  return esPagina(data) && data.actions.length>0 && (!radicado||radicadoCoincide(data,radicado));
}
export async function completarPaginas(primera:Json,cargar:(pagina:number)=>Promise<unknown>,radicado?:string):Promise<Json> {
  if(!esPagina(primera))return primera;
  const limite=limites(primera);
  const acciones=[...primera.actions];
  let parcial=primera.parcial===true||limite.invalida;
  try {
    for(let pagina=2;pagina<=Math.min(limite.paginas,1000);pagina++) {
      const datos=await cargar(pagina);
      if(!paginaValida(datos,radicado))throw Error('Página incompleta o de otro expediente');
      acciones.push(...datos.actions);
    }
  }catch{parcial=true;}
  return {...primera,actions:acciones,parcial:parcial||acciones.length<Number(limite.total??acciones.length)};
}

export function radicadoCoincide(data: Json, radicado: string): boolean {
  return [data,data.process,data.primary_case,...(Array.isArray(data.cases) ? data.cases : [])].every(c => !objeto(c) || (c.registration_number ?? c.radicado) == null || String(c.registration_number ?? c.radicado).replace(/[\s.-]/g,'') === radicado);
}
