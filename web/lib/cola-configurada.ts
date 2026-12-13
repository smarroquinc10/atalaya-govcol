import {resolve} from 'node:path';
import {crearCola,procesarCola} from './cola-servidor';
import {servicioConfigurado} from './consulta-configurada';
export function colaDisponible() {
  return process.env.NODE_ENV !== 'production' || !!process.env.ATALAYA_COLA_DB;
}
export function colaConfigurada() {
  if(process.env.NODE_ENV==='production'&&!process.env.ATALAYA_COLA_DB)throw Error('Cola persistente no configurada');
  return crearCola(process.env.ATALAYA_COLA_DB??resolve('.atalaya','cola.sqlite'));
}
export async function ejecutarCola(id:string,fin=Infinity) {
  const cola=colaConfigurada();const servicio=servicioConfigurado();
  try {const ip=cola.ipLote(id);await procesarCola(cola,id,async radicado=>{
    const r=await servicio.individual(new Request('http://localhost/api/consulta',{method:'POST',headers:{origin:'http://localhost','x-real-ip':ip},body:JSON.stringify({radicado})}));
    return {...await r.json(),radicado};
  },fin);}finally{cola.cerrar();}
}
