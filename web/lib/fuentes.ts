const FUENTES:[RegExp,string][]=[[/cpnu|consulta de procesos(?: nacional)? unificada|consulta de procesos de la rama judicial|rama judicial vía croma/i,'CPNU'],[/samai|consejo de estado/i,'SAMAI'],[/publicacion/i,'Publicaciones'],[/audiencia/i,'Audiencias']];
export function normalizarFuente(fuente:string) {
 const nombres=FUENTES.filter(([patron])=>patron.test(fuente)).map(([,nombre])=>nombre);
 return nombres.join(' + ') || fuente || 'Sin fuente';
}
export const esFuenteSamai=(fuente:string)=>normalizarFuente(fuente).split(' + ').includes('SAMAI');
