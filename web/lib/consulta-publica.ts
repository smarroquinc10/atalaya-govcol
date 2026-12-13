import {registrarIntento} from './estado-fuentes';
import {fuenteRadicado} from './radicado';
import type {ResultadoConsulta} from './cartera';
export async function consultarPublico(radicado:string):Promise<ResultadoConsulta>{
 const r=await fetch('/api/consulta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({radicado}),signal:AbortSignal.timeout(90000)});
 const cuerpo=await r.json();
 registrarIntento(fuenteRadicado(radicado)==='SAMAI'?'SAMAI':'CPNU',r.ok&&cuerpo.ok===true);
 return {...cuerpo,radicado,ok:r.ok&&cuerpo.ok===true};
}
export function recordarConsulta(resultado:ResultadoConsulta){
 if(resultado.reservado||!resultado.radicado)return;
 try{sessionStorage.setItem(`atalaya.consulta.${resultado.radicado}`,JSON.stringify(resultado));}catch{/* La consulta sigue visible aunque el almacenamiento esté lleno. */}
}
