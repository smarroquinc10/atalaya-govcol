"use client";
import { useEffect, useState } from 'react';
import { fechaHora } from '@/lib/formato';
export function VerificarSello() {
  const [huella, setHuella] = useState('');
  const [texto, setTexto] = useState('');
  const [original, setOriginal] = useState('');
  useEffect(() => { const t = setTimeout(() => setHuella(new URLSearchParams(window.location.search).get('huella') ?? ''), 0); return () => clearTimeout(t); }, []);
  async function verificar() {
    setOriginal('');
    try {
      const r = await fetch(`/api/sellos?huella=${encodeURIComponent(huella)}`);
      const d = await r.json();
      if (!r.ok) { setTexto(d.mensaje); return; }
      setOriginal(JSON.stringify(d, null, 2));
      setTexto(`Capturado el ${fechaHora(d.capturado)}. Fuente: ${d.fuente}. Huella: ${d.huella}.`);
    } catch { setTexto('No se pudo consultar el registro'); }
  }
  return <div><label>Huella SHA-256<input className="block w-full border p-2" value={huella} onChange={e => setHuella(e.target.value)} /></label><button className="enlace-tactil" onClick={() => void verificar()}>Verificar</button><p className="whitespace-pre-wrap break-all" role="status">{texto}</p>{original && <a className="enlace-tactil" href={'data:application/json;charset=utf-8,' + encodeURIComponent(original)} download="sello-original.json">Descargar registro original para comprobar la huella</a>}</div>;
}
