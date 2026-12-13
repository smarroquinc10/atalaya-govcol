'use client';
import { useState } from 'react';
import { verificarSirnaIlustrativo } from '@/lib/video';
import { AvisoVideo } from './BaseVideo';

export function SirnaVideo({ verificado = false }: { verificado?: boolean }) {
  const [correo, setCorreo] = useState('abogado1@example.com');
  const [radicado, setRadicado] = useState('00000310300020259000100'); // FICTICIO
  const [resultado, setResultado] = useState(verificado ? 'vigente' : '');
  const estado = resultado;
  const mensajes: Record<string, string> = { vigente: 'Abogado inscrito y vigente · Resultado simulado.', no_figura: 'No figura · Resultado simulado', invalido: 'Revise el correo y el radicado de 23 dígitos.' };
  return <section className="video-ui v-contenido" id="sirna-video"><p className="v-prototipo">Simulación · Integración propuesta con SIRNA</p><div className="v-dos"><form className="v-panel" onSubmit={e => { e.preventDefault(); setResultado(verificarSirnaIlustrativo(correo, radicado)); }}><h1>Verificar correo entrante</h1><p>Simulación de SIRNA. Pruebe con abogado1@example.com. Otro remitente ficticio mostrará que no figura. Los datos se mantienen en memoria y se borran al salir.</p><label>Remitente<input type="email" required value={correo} onChange={e => { setCorreo(e.target.value); setResultado(''); }} /></label><label>Radicado ficticio<input inputMode="numeric" pattern="[0-9]{23}" required value={radicado} onChange={e => { setRadicado(e.target.value); setResultado(''); }} /></label><button type="submit" className="v-button">Verificar remitente</button><p role="status">{mensajes[estado]}</p><p className="v-pequeno">El registro documentado de SIRNA permite verificar tarjeta y vigencia, pero no acredita el correo del remitente ni su representación en un proceso.</p></form><article className="v-panel v-solicitud"><h2>✉ Solicitud de acceso</h2><p>Acceso a expediente</p><hr /><h3>Solicitante ficticio 1</h3><p>{correo}</p><p className="v-radicado">{radicado}</p>{estado === 'vigente' && <div className="v-sello-sirna">Simulación · no se consultó SIRNA<small>Resultado simulado · Sin consulta a SIRNA</small></div>}<AvisoVideo>Sin consulta a SIRNA. No acredita tarjeta profesional, vigencia, identidad, correo ni representación; no concede acceso.</AvisoVideo></article></div></section>;
}
