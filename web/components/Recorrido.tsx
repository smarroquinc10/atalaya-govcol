"use client";
import {useEffect,useState} from 'react';
import {cuentaDemo} from '@/lib/cuentas';
const GUIAS={ciudadano:['Registre su cuenta y confirme su correo.','Agregue el radicado de su proceso.','Revise la fuente y la fecha de consulta.','Abra el documento oficial y conserve sus referencias.'],abogado:['Abra Por revisar para conocer las novedades.','Cargue su cartera desde Excel o CSV.','Revise cada actuación, estado y anexo.','Confirme los datos de sus términos y audiencias.','Marque lo revisado y consulte la bitácora.'],despacho:['Identifique su despacho y confirme el perfil.','Revise sus procesos y audiencias del día.','Abra cada solicitud y compruebe su soporte.','Decida qué expediente puede compartir por el canal oficial.']};
export function Recorrido({perfilInicial='ciudadano',alTerminar}:{perfilInicial?:keyof typeof GUIAS;alTerminar?:()=>void}={}) {
 const [perfil,setPerfil]=useState<keyof typeof GUIAS>(perfilInicial);const [paso,setPaso]=useState(0);const [visible,setVisible]=useState(true);
 const cerrar=()=>{setVisible(false);alTerminar?.();};
 return <section aria-label="Recorrido guiado"><label>Su perfil<select className="enlace-tactil" value={perfil} onChange={e=>{setPerfil(e.target.value as keyof typeof GUIAS);setPaso(0);setVisible(true);}}>{Object.keys(GUIAS).map(p=><option key={p}>{p}</option>)}</select></label>{visible?<><p>Paso {paso+1} de {GUIAS[perfil].length}</p><progress value={paso+1} max={GUIAS[perfil].length}/><p key={`${perfil}-${paso}`} className="recorrido-paso">{GUIAS[perfil][paso]}</p><button className="enlace-tactil" disabled={!paso} onClick={()=>setPaso(paso-1)}>Anterior</button><button className="enlace-tactil" onClick={()=>paso+1<GUIAS[perfil].length?setPaso(paso+1):cerrar()}>{paso+1<GUIAS[perfil].length?'Siguiente':'Finalizar'}</button><button className="enlace-tactil" onClick={cerrar}>Saltar recorrido</button></>:<button className="enlace-tactil" onClick={()=>{setPaso(0);setVisible(true);}}>Repetir recorrido</button>}<details><summary>Guion del video de este perfil</summary><ol>{GUIAS[perfil].map(p=><li key={p}>{p}</li>)}</ol><p>Video pendiente de producción. El recorrido permite explorar estos pasos.</p></details></section>;
}

export function PrimerRecorrido() {
 const [inicio,setInicio]=useState<{perfil:keyof typeof GUIAS;clave:string}|null>(null);
 useEffect(()=>{const timer=setTimeout(()=>{try{const c=cuentaDemo();if(!c)return;const perfil=c.rol==='despacho_judicial'?'despacho':c.rol==='ciudadano'?'ciudadano':'abogado';const clave=`atalaya.recorrido.v1.${c.id}`;if(!localStorage.getItem(clave))setInicio({perfil,clave});}catch{}},0);return()=>clearTimeout(timer);},[]);
 if(!inicio)return null;
 return <aside className="mx-auto my-4 w-full max-w-lectura border border-filete bg-hoja p-4" aria-label="Ayuda del primer ingreso"><h2 className="titular text-titulo-2">Conozca su espacio</h2><Recorrido perfilInicial={inicio.perfil} alTerminar={()=>{try{localStorage.setItem(inicio.clave,'visto');}catch{}setInicio(null);}}/><p>Puede repetir este recorrido desde Ayuda.</p></aside>;
}
