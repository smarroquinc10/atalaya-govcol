export type EstadoVerificacion='pendiente'|'sirna'|'correo_oficial'|'no_coincide';
export interface SolicitudVerificacion { perfil:string; correo:string; tarjeta?:string; documento?:string; codigoDespacho?:string }
interface Dependencias { clave?:string; consultar?:typeof fetch }
export interface Verificacion { estado:EstadoVerificacion; detalle:string; ficticio?:boolean }
const pendiente:Verificacion={estado:'pendiente',detalle:'Verificación pendiente. No se ha confirmado la identidad.'};
type Objeto=Record<string,unknown>;
function objeto(v:unknown):Objeto {return v!==null && typeof v==='object' ? v as Objeto : {};}
const vigente=(v:unknown)=>typeof v==='string' && v.toUpperCase()==='VIGENTE';
function interpretarAbogado(d:SolicitudVerificacion,r:Objeto):Verificacion {
  if(typeof r.found!=='boolean') return pendiente;
  const tarjetas=Array.isArray(r.cards)?r.cards.map(objeto):[];
  const coincide=d.documento ? vigente(objeto(r.registration).status) && tarjetas.some(t=>t.card_number===d.tarjeta && vigente(t.status)) : r.card_number===d.tarjeta && vigente(r.card_status);
  return r.found && coincide ? {estado:'sirna',detalle:'Verificado por SIRNA. Tarjeta profesional vigente; no acredita titularidad del correo.'} : {estado:'no_coincide',detalle:'No figura una tarjeta profesional vigente que coincida.'};
}
function interpretarDespacho(d:SolicitudVerificacion,r:Objeto):Verificacion {
  if(!Array.isArray(r.mailboxes)) return pendiente;
  const coincide=r.mailboxes.map(objeto).some(m=>m.court_code===d.codigoDespacho && String(m.email).toLowerCase()===d.correo.toLowerCase());
  return coincide ? {estado:'correo_oficial',detalle:'Correo oficial confirmado en el directorio del despacho. No acredita control del buzón.'} : {estado:'no_coincide',detalle:'El correo no figura para este código de despacho.'};
}
export async function verificarProfesional(d:SolicitudVerificacion,{clave,consultar=fetch}:Dependencias):Promise<Verificacion> {
  if(!clave) return {...pendiente,ficticio:d.correo.endsWith('@example.com')};
  const despacho=d.perfil==='despacho_judicial';
  const {ruta,cuerpo}=consultaCroma(d);
  try {
    const respuesta=await consultar(`https://api.croma.run/co/${ruta}/v1`,{method:'POST',headers:{Authorization:`Bearer ${clave}`,'Content-Type':'application/json'},body:JSON.stringify(cuerpo),cache:'no-store',signal:AbortSignal.timeout(12000)});
    if(!respuesta.ok) return pendiente;
    const sobre=objeto(await respuesta.json()); const r=objeto(sobre.data??sobre);
    return despacho?interpretarDespacho(d,r):interpretarAbogado(d,r);
  } catch {return pendiente;}
}
function consultaCroma(d:SolicitudVerificacion) {
  if(d.perfil==='despacho_judicial') return {ruta:'rama-judicial/emails-by-court',cuerpo:{court_code:d.codigoDespacho}};
  if(d.documento) return {ruta:'sirna/lawyer',cuerpo:{document_type:'CC',document_number:d.documento}};
  return {ruta:'sirna/card',cuerpo:{card_number:d.tarjeta}};
}
export function validarSolicitudVerificacion(v:unknown):SolicitudVerificacion {
  const d=objeto(v);
  if(typeof d.correo!=='string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) throw new Error('Revise el correo.');
  if(d.perfil==='despacho_judicial') return validarDespacho(d,d.correo);
  if(d.perfil!=='abogado_independiente') throw new Error('Perfil no válido.');
  if(typeof d.tarjeta!=='string' || !/^[\w.-]{1,40}$/.test(d.tarjeta)) throw new Error('Revise la tarjeta profesional.');
  const documento=validarDocumento(d.documento);
  return {perfil:d.perfil,correo:d.correo,tarjeta:d.tarjeta,documento};
}
function validarDocumento(v:unknown):string|undefined {
  if(v===undefined) return undefined;
  if(typeof v!=='string' || !/^\d{4,15}$/.test(v)) throw new Error('Documento de verificación no válido.');
  return v;
}
function validarDespacho(d:Objeto,correo:string):SolicitudVerificacion {
  if(typeof d.codigoDespacho!=='string' || !/^\d{12}$/.test(d.codigoDespacho)) throw new Error('Use un código de despacho de 12 dígitos.');
  const dominio=correo.toLowerCase().split('@')[1];
  if(!['example.com','cendoj.ramajudicial.gov.co'].includes(dominio)) throw new Error('El despacho requiere un correo institucional.');
  return {perfil:'despacho_judicial',correo,codigoDespacho:d.codigoDespacho};
}
