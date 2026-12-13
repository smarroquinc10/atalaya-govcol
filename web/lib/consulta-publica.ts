import {tokenConsulta} from './operacion-carga';
import {registrarIntento} from './estado-fuentes';
import {fuenteRadicado} from './radicado';
import type {ResultadoConsulta} from './cartera';
import {disponibilidadConsulta} from './carga-directa';
export async function consultarPublico(radicado:string,pedir:typeof fetch=fetch):Promise<ResultadoConsulta>{
 const token=tokenConsulta();
 const pedirSesion:typeof fetch=(url,opciones)=>{
  const headers=new Headers(opciones?.headers);headers.set('x-consulta-sesion',token);
  return pedir(url,{...opciones,headers});
 };
 const capacidad=await disponibilidadConsulta(pedirSesion,[radicado]);
 if(capacidad.resultados[radicado])return capacidad.resultados[radicado];
 if(!capacidad.disponible)return {ok:false,pendiente:true,radicado,mensaje:capacidad.mensaje};
 const r=await pedirSesion('/api/consulta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({radicado}),signal:AbortSignal.timeout(90000)});
 const cuerpo=await r.json();
 registrarIntento(fuenteRadicado(radicado)==='SAMAI'?'SAMAI':'CPNU',r.ok&&cuerpo.ok===true);
 return {...cuerpo,radicado,ok:r.ok&&cuerpo.ok===true};
}
export function recordarConsulta(resultado:ResultadoConsulta){
 if(resultado.reservado||!resultado.radicado)return;
 try{sessionStorage.setItem(`atalaya.consulta.${resultado.radicado}`,JSON.stringify(resultado));}catch{/* La consulta sigue visible aunque el almacenamiento esté lleno. */}
}
