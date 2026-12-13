"use client";
import Link from 'next/link';
import {useCuenta} from './SesionCuenta';
import {nombreRol} from '@/lib/acceso';
import {EntrarDemo} from './EntrarDemo';
export function MiCuenta(){const cuenta=useCuenta();if(!cuenta)return null;return <section className="mx-auto max-w-lectura p-6"><h1 className="titular text-titulo-1">Mi cuenta</h1><p className="my-4 break-all">{cuenta.correo}</p><p>{nombreRol(cuenta.rol)}</p><Link href="/seleccionar-perfil" className="enlace-tactil">Cambiar de perfil</Link><EntrarDemo/></section>;}
