'use client';
import {useState} from 'react';
import {AvisoVideo} from './BaseVideo';

const CONTENCIOSO = ['Demanda', 'Reparto', 'Admisión', 'Notificación', 'Audiencia inicial', 'Pruebas', 'Alegatos', 'Sentencia', 'Recursos'];
const CIVIL = ['Demanda', 'Admisión', 'Notificación', 'Contestación', 'Audiencia inicial', 'Audiencia de instrucción y juzgamiento', 'Sentencia', 'Recursos'];
const COLORES = {pasada:'#1f3a5f', actual:'#2f5fc4', futura:'#e3e7ee'};

/** Secuencia literal del guion. No interviene en la inferencia de fases reales. */
export function LineaGuion({fase = 5, contencioso = true, compacto = false}: {fase?: number; contencioso?: boolean; compacto?: boolean}) {
  const fases = contencioso ? CONTENCIOSO : CIVIL;
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const indice = fase - 1;
  return <section className={`linea-fases${compacto ? ' linea-fases-compacta' : ''}`} data-linea-fases aria-label="Fases ilustrativas del video">
    <div className="linea-fases-desplazamiento"><ol style={{gridTemplateColumns:`repeat(${fases.length},minmax(0,1fr))`}}>
      {fases.map((nombre,i) => {
        const estado = i < indice ? 'pasada' : i === indice ? 'actual' : 'futura';
        return <li key={nombre} data-nodo-fase={nombre} data-estado={estado} aria-current={i === indice ? 'step' : undefined}>
          {!compacto && i === indice && <span className="linea-fases-insignia">{indice < fases.length/3 ? 'Vas al inicio' : indice < fases.length*2/3 ? 'Vas en la mitad' : 'Vas cerca del final'}</span>}
          <>{compacto ? <span className="linea-fases-bloque" style={{backgroundColor:COLORES[estado]}} title={nombre} /> : <button type="button" onClick={() => setSeleccion(nombre)} aria-label={`${nombre}: ${estado}. Ejemplo del video`}>
            <span className="linea-fases-bloque" style={{backgroundColor:COLORES[estado]}} />
            {!compacto && <span className="linea-fases-nombre">{nombre}</span>}
          </button>}</>
        </li>;
      })}
    </ol></div>
    {compacto && <button className="enlace-tactil" type="button" onClick={()=>setSeleccion(fases[indice])}>Ver actuaciones de la fase</button>}
    {!compacto && <><p><strong>Fase {fase} de {fases.length} · {fases[indice]}</strong></p><p>Sigue: {fases[indice+1] ?? 'No hay otra fase'} · faltan {fases.length - fase} etapas</p></>}
    {seleccion && <p role="status">{seleccion} · Etapa ilustrativa, sin actuaciones que la acrediten.</p>}
    <AvisoVideo>Secuencia del video; no determina la fase ni los términos de un expediente real.</AvisoVideo>
  </section>;
}
