"use client";
import {useCuenta} from './SesionCuenta';
import {perfilesHabilitados,seleccionarPerfil} from '@/lib/seleccion-perfil';
import {activarCuenta} from '@/lib/cuentas';
import {nombreRol,rutaInicial} from '@/lib/acceso';
export function SelectorPerfil(){const cuenta=useCuenta();if(!cuenta)return null;const perfiles=perfilesHabilitados(cuenta);return <section className="mx-auto max-w-lectura px-4 py-10"><h1 className="titular text-titulo-1">¿Con qué perfil quiere trabajar?</h1><p className="my-4">Solo aparecen los perfiles habilitados para su cuenta.</p><div className="grid gap-4 sm:grid-cols-2">{perfiles.map(rol=><button className="min-h-fila border border-control bg-hoja p-6 text-left" key={rol} onClick={()=>{activarCuenta(seleccionarPerfil(cuenta,rol));window.location.assign(rutaInicial(rol));}}><strong className="titular text-titulo-2">{nombreRol(rol)}</strong><p className="mt-2">{rol==='abogado'?'Mis procesos, agenda y términos.':'Procesos del despacho, carga y programación.'}</p></button>)}</div>{!perfiles.length&&<p role="status">La verificación de su perfil está pendiente. Mientras tanto, puede consultar procesos sin cuenta.</p>}</section>;}
