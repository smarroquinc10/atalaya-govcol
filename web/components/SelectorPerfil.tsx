"use client";
import Link from 'next/link';
import {useCuenta} from './SesionCuenta';
import {perfilesHabilitados,seleccionarPerfil} from '@/lib/seleccion-perfil';
import {activarCuenta, type Rol} from '@/lib/cuentas';
import {nombreRol,rutaInicial} from '@/lib/acceso';

const PROFESIONALES: {rol: Rol; descripcion: string}[] = [
 {rol:'abogado',descripcion:'Mis procesos, agenda y términos.'},
 {rol:'entidad_admin',descripcion:'Dependencias, abogados y procesos.'},
 {rol:'despacho_judicial',descripcion:'Procesos del juzgado, carga y programación.'},
];
const estilo='tarjeta-perfil min-h-fila border border-control bg-hoja p-6 text-left';

export function SelectorPerfil(){
 const cuenta=useCuenta();
 const habilitados=cuenta?perfilesHabilitados(cuenta):[];
 return <section className="mx-auto max-w-pagina px-4 py-10">
  <h2 className="titular text-titulo-1">¿Con qué perfil quiere trabajar?</h2>
  <p className="my-4">Ciudadano permite consultar sin cuenta. Los perfiles profesionales requieren una cuenta habilitada.</p>
  <div className="grid gap-4 sm:grid-cols-2">
   <Link className={estilo} href="/consulta"><strong className="titular text-titulo-2">Ciudadano</strong><p className="mt-2">Información del aplicativo y consulta pública por número de proceso: uno, varios o un Excel. Sin cuenta.</p></Link>
   {PROFESIONALES.map(({rol,descripcion})=>{
    const contenido=<><strong className="titular text-titulo-2">{nombreRol(rol)}</strong>{rol==='despacho_judicial'&&<p>Rama Judicial</p>}<p className="mt-2">{descripcion}</p></>;
    return cuenta?<button className={estilo} key={rol} disabled={!habilitados.includes(rol)} onClick={()=>{activarCuenta(seleccionarPerfil(cuenta,rol));window.location.assign(rutaInicial(rol));}}>{contenido}{!habilitados.includes(rol)&&<p>Este perfil no está habilitado para su cuenta.</p>}</button>:<Link className={estilo} key={rol} href="/ingresar">{contenido}</Link>;
   })}
  </div>
 </section>;
}
