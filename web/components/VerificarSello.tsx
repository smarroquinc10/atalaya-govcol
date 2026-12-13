"use client";
import {useEffect,useState} from 'react';
export function VerificarSello() {
  const [huella,setHuella]=useState('');const [texto,setTexto]=useState('');
  useEffect(()=>{const t=setTimeout(()=>setHuella(new URLSearchParams(window.location.search).get('huella')??''),0);return()=>clearTimeout(t);},[]);
  async function verificar() {try{const r=await fetch(`/api/sellos?huella=${encodeURIComponent(huella)}`);const d=await r.json();setTexto(r.ok?JSON.stringify(d,null,2):d.mensaje);}catch{setTexto('No se pudo consultar el registro');}}
  return <div><label>Huella SHA-256<input className="block w-full border p-2" value={huella} onChange={e=>setHuella(e.target.value)} /></label><button className="enlace-tactil" onClick={()=>void verificar()}>Verificar</button><pre className="whitespace-pre-wrap break-all" role="status">{texto}</pre></div>;
}
