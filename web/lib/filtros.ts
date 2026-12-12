import { estadoResultado, type ProcesoLocal } from "./cartera";
import { estimarFase } from "./fases";
import { normalizarBusqueda } from "./radicado";
export type Filtros=Record<string,string[]>;
export const GRUPOS=['tipo','fase','despacho','ciudad','fuente','consulta','responsable','cliente','revision'] as const;
export function atributos(p:ProcesoLocal):Record<string,string> {
  return {tipo:p.datos['tipo de proceso']||'Sin dato en la fuente',fase:estimarFase(p.datos['tipo de proceso'],p.novedades,p.resultado?.etapa)??'Fase no determinada',despacho:p.resultado?.despacho||'Sin dato en la fuente',ciudad:p.datos.ciudad||'Sin dato en la fuente',fuente:p.resultado?.fuente||'Sin consultar',consulta:estadoResultado(p.resultado),responsable:p.datos['responsable (correo)']||'Sin asignar',cliente:p.datos.cliente||'Sin asignar',revision:p.novedades.some(n=>!n.revisada)?'Sin revisar':'Revisado'};
}
export class IndiceCartera {
  private indices=new Map<string,Map<string,Set<number>>>();
  private textos:string[];
  readonly procesos:ProcesoLocal[];
  constructor(procesos:ProcesoLocal[]) {
    this.procesos=procesos.filter(p=>!p.resultado?.reservado);
    this.textos=this.procesos.map(p=>normalizarBusqueda([p.radicado,...Object.values(p.datos),p.resultado?.despacho,...p.novedades.map(n=>n.anotacion??n.tipo)].join(' ')));
    this.procesos.forEach((p,i)=>Object.entries(atributos(p)).forEach(([grupo,valor])=>{
      if(!this.indices.has(grupo)) this.indices.set(grupo,new Map());
      const opciones=this.indices.get(grupo)!; if(!opciones.has(valor)) opciones.set(valor,new Set()); opciones.get(valor)!.add(i);
    }));
  }
  private ids(filtros:Filtros,busqueda=''):Set<number> {
    let candidatos=new Set(this.procesos.map((_,i)=>i));
    for(const [grupo,valores] of Object.entries(filtros)) {
      if(!valores.length) continue;
      const union=new Set(valores.flatMap(v=>[...(this.indices.get(grupo)?.get(v)??[])]));
      candidatos=new Set([...candidatos].filter(i=>union.has(i)));
    }
    const q=normalizarBusqueda(busqueda); return q?new Set([...candidatos].filter(i=>this.textos[i].includes(q))):candidatos;
  }
  filtrar(filtros:Filtros,busqueda='') { return [...this.ids(filtros,busqueda)].map(i=>this.procesos[i]); }
  conteos(grupo:string,filtros:Filtros,busqueda=''):Map<string,number> {
    const propios={...filtros};delete propios[grupo];const ids=this.ids(propios,busqueda);
    return new Map([...(this.indices.get(grupo)??[])].map(([valor,miembros])=>[valor,[...miembros].filter(i=>ids.has(i)).length]));
  }
}
