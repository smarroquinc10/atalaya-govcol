import {cuentaDemo,CLAVE_CUENTA} from './cuentas';
import {leerCartera,guardarCartera,novedadesResultado,type ResultadoConsulta,type ProcesoLocal} from './cartera';
import {consultarPublico} from './consulta-publica';
import {conservarConsulta} from './mis-procesos';
import {crearOperacionCarga} from './operacion-carga';

const enCurso=new Set<string>();
type Consultar=(radicado:string)=>Promise<ResultadoConsulta>;
function iniciarRefresco(){
 const cuenta=cuentaDemo();
 if(!cuenta?.ficticio || !['abogado-ejemplo','entidad-ejemplo','despacho-ejemplo'].includes(cuenta.id))return;
 const clave=`atalaya.recorrido.refresco.v1.${cuenta.id}`;
 if(enCurso.has(clave)||sessionStorage.getItem(clave))return;
 const procesos=leerCartera();
 if(!procesos.length)return;
 enCurso.add(clave);
 return {clave,procesos};
}
async function intentarConsulta(consultar:Consultar,radicado:string){
 try{return await consultar(radicado);}
 catch{return {ok:false,mensaje:'La fuente no está disponible por ahora.'};}
}
function guardarRefresco(p:ProcesoLocal,nueva:ResultadoConsulta){
 // Lea otra vez para conservar revisiones hechas durante la petición.
 const actual=leerCartera().find(a=>a.radicado===p.radicado&&a.origenEntidad===p.origenEntidad);
 if(!actual)return;
 const intento=new Date().toISOString();
 const resultado=conservarConsulta(actual.resultado,{...nueva,ultimoIntento:intento},intento);
 guardarCartera([{...actual,resultado,novedades:nueva.ok?novedadesResultado(nueva):[]}]);
}
export async function refrescarRecorrido(consultar?:Consultar){
 const iniciado=iniciarRefresco();
 if(!iniciado)return;
 const {clave,procesos}=iniciado;
 const identidad=localStorage.getItem(CLAVE_CUENTA);
 const operacion=crearOperacionCarga(new AbortController().signal);
 try{
  for(const p of procesos){
   if(localStorage.getItem(CLAVE_CUENTA)!==identidad)return;
   const nueva=await intentarConsulta(consultar??(rad=>consultarPublico(rad,operacion.pedir)),p.radicado);
   operacion.comprobar();
   guardarRefresco(p,nueva);
   if(nueva.cupoAgotado||nueva.pendiente)break;
  }
  sessionStorage.setItem(clave,'1');
 }finally{enCurso.delete(clave);}
}
