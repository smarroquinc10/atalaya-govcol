import { diaColombia } from './fechas';
import { tonoDias, type EstadoTermino } from './terminos';
import { urlSegura } from './cartera';
import type {ActuacionConsulta,ProcesoLocal} from './cartera';
export const AVISO_COLORES='Los colores son una referencia visual sobre las fechas publicadas; no constituyen cómputo oficial de términos.';
export function tonoFecha(fecha:string|null|undefined,hoy:string):EstadoTermino {
 if(!fecha||!Number.isFinite(Date.parse(fecha)))return 'gris';
 const dias=(Date.parse(diaColombia(fecha))-Date.parse(hoy))/86400000;
 return tonoDias(dias);
}
export function urgenciaFecha(fecha:string|null|undefined,hoy:string){
 const tono=tonoFecha(fecha,hoy);
 if(!fecha||!Number.isFinite(Date.parse(fecha)))return {tono,color:'gris',forma:'○',texto:'Sin fecha publicada'};
 const dias=(Date.parse(diaColombia(fecha))-Date.parse(hoy))/86400000;
 if(dias<=0)return {tono,color:'rojo',forma:'■',texto:'Fecha publicada pasada o para hoy'};
 if(dias<=5)return {tono,color:'ambar',forma:'▲',texto:'Fecha publicada próxima'};
 return {tono,color:'verde',forma:'●',texto:'Fecha publicada lejana'};
}
export const idActuacion=(a:ActuacionConsulta,i:number)=>'act-'+encodeURIComponent(a.idExterno??String(a.orden??i));
function categoriaEvento(a:ActuacionConsulta) {
 if(/audiencia/i.test(a.tipoEvento??a.tipo??''))return 'audiencias' as const;
 if(/fijaci[oó]n(?: en| de)? estado/i.test(a.tipo??''))return 'estados' as const;
 return 'terminos' as const;
}
export function eventosProcesos(procesos:ProcesoLocal[]){
 return procesos.flatMap(p=>(p.resultado?.actuaciones??[]).flatMap((a,i)=>{
 const fecha=a.fechaEvento??a.finTermino??a.inicioTermino;
 if(!fecha)return [];
 return [{id:p.radicado+'-'+idActuacion(a,i),radicado:p.radicado,categoria:categoriaEvento(a),esVencimiento:!a.fechaEvento && !!a.finTermino,fecha:diaColombia(fecha),titulo:a.tipoEvento??a.tipo??'Fecha publicada',inicio:a.fechaEvento??undefined,fuente:a.fuente??p.resultado?.fuente??'Sin fuente',consultado:a.consultado??p.resultado?.consultado,enlace:a.enlace??p.resultado?.enlace,href:'/proceso/'+p.radicado+'#'+idActuacion(a,i)}];
 })).sort((a,b)=>a.fecha.localeCompare(b.fecha));
}
export function urgenciaProceso(p:ProcesoLocal,hoy:string){
 return estadoUrgenciaProceso(p,hoy).color;
}
export function estadoUrgenciaProceso(p:ProcesoLocal,hoy:string){
 const estados=eventosProcesos([p]).map(e=>urgenciaFecha(e.fecha,hoy));
 return estados.find(e=>e.color==='rojo')??estados.find(e=>e.color==='ambar')??estados[0]??urgenciaFecha(null,hoy);
}
export function filtrarProcesos(procesos:ProcesoLocal[],f:Record<string,string>,hoy:string){
 return procesos.filter(p=>coincideProceso(p,f,hoy));
}
function coincideProceso(p:ProcesoLocal,f:Record<string,string>,hoy:string){
 const atributos:Record<string,string>={fuente:p.resultado?.fuente??'',urgencia:urgenciaProceso(p,hoy),estado:estadoProceso(p),consulta:p.resultado?.ok?'consultado':'pendiente',jurisdiccion:p.datos['tipo de proceso']??'',origen:p.datos.origen??'',reciente:publicacionReciente(p,hoy)?'si':'no'};
 return Object.entries(f).every(([clave,valor])=>!valor||atributos[clave]===valor);
}
export function estadoProceso(p:ProcesoLocal){
 if(p.datos['fecha de cierre']||p.datos.estado==='terminado')return 'terminado';
 return p.datos.estado==='activo'?'activo':'sin_confirmar';
}
export function publicacionReciente(p:ProcesoLocal,hoy:string){
 const limite=Date.parse(hoy)-7*86400000;
 return p.novedades.some(n=>Date.parse(n.fecha)>=limite&&n.fecha<=hoy);
}
export function calendarioIcs(eventos:ReturnType<typeof eventosProcesos>){
 const escapar=(v:string)=>v.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Atalaya//Fechas publicadas//ES',...eventos.flatMap(e=>['BEGIN:VEVENT','UID:'+e.id+'@example.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),e.inicio?'DTSTART:'+new Date(e.inicio).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''):'DTSTART;VALUE=DATE:'+e.fecha.replaceAll('-',''),'SUMMARY:'+escapar(e.titulo),'DESCRIPTION:'+escapar(e.radicado+' · '+e.fuente),'URL:'+(urlSegura(e.enlace)?String(e.enlace).replace(/[\r\n]/g,''):''),'END:VEVENT']),'END:VCALENDAR'].join('\r\n')+'\r\n';
}
