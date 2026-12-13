export interface SolicitudAcceso {nombre:string;tarjeta:string;radicado:string;destino:string;participacion:string;confirmado:boolean}
export function prepararSolicitud(d:SolicitudAcceso,demo=false) {
 const campos=[d.nombre,d.tarjeta,d.radicado,d.destino,d.participacion];
 if(campos.some(v=>typeof v!=='string'||!v.trim()||v.length>200||/[\r\n\x00-\x1f]/.test(v)))throw Error('Complete los campos sin saltos de línea.');
 if(!/^\d{23}$/.test(d.radicado))throw Error('El radicado debe tener 23 dígitos.');
 if(!destinoValido(d.destino,demo))throw Error('Copie el correo institucional del despacho desde su directorio oficial.');
 if(!d.confirmado)throw Error('Confirme que enviará la solicitud desde su correo registrado en SIRNA.');
 const asunto=`Solicitud de acceso a expediente · ${d.radicado}`;
 const cuerpo=`Señores del despacho:\n\nSolicito acceso al expediente ${d.radicado}, en calidad de ${d.participacion.trim()}.\n\nNombre: ${d.nombre.trim()}\nTarjeta profesional: ${d.tarjeta.trim()}\n\nEnviaré esta solicitud desde mi correo registrado en SIRNA. Adjunto los documentos que sustentan mi representación, según los requisitos del despacho. Solicito que comprueben el remitente, la vigencia de la tarjeta y mi legitimación antes de resolver la solicitud.\n\nAtentamente,\n${d.nombre.trim()}`;
 return {asunto,cuerpo,enlace:`mailto:${d.destino.trim()}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`};
}

function destinoValido(destino:string,demo:boolean) {
 const [buzon,dominio,...resto]=destino.toLowerCase().split('@');
 const permitidos=demo?['cendoj.ramajudicial.gov.co','example.com']:['cendoj.ramajudicial.gov.co'];
 return resto.length===0 && /^[\w.+-]+$/.test(buzon) && permitidos.includes(dominio);
}
