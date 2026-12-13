import type {ProcesoLocal,ActuacionConsulta} from './cartera';
import {calcular} from './terminos';
import {faseActo,ordenarActos,tipoDeProceso} from './fases';
import {normalizarBusqueda} from './radicado';
import {diaColombia,fechaValida} from './fechas';

function calcularActo(a:ActuacionConsulta,tipo:string):string|undefined {
 const texto=normalizarBusqueda(`${a.tipo??''} ${a.anotacion??''}`);
 const fase=faseActo(tipo,a);
 const abre=/traslado|notificacion|fijacion.*estado|auto admisorio|auto admite/.test(texto);
 if(!abre || /\b(?:no|sin|niega|suspende)\b/.test(texto))return;
 // Una fase no determina por sí sola la duración ni acredita la notificación.
 const duracion=texto.match(/(?:termino de|por)\s+(?:\w+\s*\()?([0-9]{1,3})\)?\s*dias(?:\s+(habiles|calendario))?/);
 const dias=duracion?Number(duracion[1]):(fase && /traslado.*(?:articulo|art\.)\s*110/.test(texto)?3:0);
 if(!dias)return;
 const notificacion=a.inicioTermino??a.fecha;
 if(!notificacion)return;
 try{return calcular({notificacion:diaColombia(notificacion),dias,tipo:duracion?.[2]==='calendario'?'calendario':'habiles'}).vencimiento;}catch{return;}
}

export function plazoRegistrado(p:ProcesoLocal,hoy:string):{fin:string;calculado:boolean}|undefined {
 const actos=p.resultado?.actuaciones??[];
 const {tipo}=tipoDeProceso(p.resultado?.clase,p.datos['tipo de proceso']??p.resultado?.tipo??'',p.resultado?.despacho,actos);
 for(const acto of ordenarActos(actos).reverse()){
  const a=acto as ActuacionConsulta;
  if(a.fecha && (!fechaValida(a.fecha.slice(0,10)) || diaColombia(a.fecha)>hoy))continue;
  if(a.finTermino && Number.isFinite(Date.parse(a.finTermino)))return {fin:diaColombia(a.finTermino),calculado:false};
  const fin=calcularActo(a,tipo);
  if(fin)return {fin,calculado:true};
 }
}
