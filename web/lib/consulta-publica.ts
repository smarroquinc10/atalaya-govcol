import {tokenConsulta} from './operacion-carga';
import {registrarIntento} from './estado-fuentes';
import {fuenteRadicado} from './radicado';
import type {ResultadoConsulta} from './cartera';
export async function consultarPublico(radicado:string,pedir:typeof fetch=fetch):Promise<ResultadoConsulta>{
 const r=await pedir('/api/consulta',{method:'POST',headers:{'Content-Type':'application/json','x-consulta-sesion':tokenConsulta()},body:JSON.stringify({radicado}),signal:AbortSignal.timeout(90000)});
 const cuerpo=await r.json();
 registrarIntento(fuenteRadicado(radicado)==='SAMAI'?'SAMAI':'CPNU',r.ok&&cuerpo.ok===true);
 return {...cuerpo,radicado,ok:r.ok&&cuerpo.ok===true};
}
export function recordarConsulta(resultado:ResultadoConsulta){
 if(resultado.reservado||!resultado.radicado)return;
 try{sessionStorage.setItem(`atalaya.consulta.${resultado.radicado}`,JSON.stringify(resultado));}catch{/* La consulta sigue visible aunque el almacenamiento esté lleno. */}
}
