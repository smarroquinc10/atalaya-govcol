import * as datos from '../data/casos-reales.json';

export function leerCatalogo(valor:unknown):typeof datos.casos {
 if(!valor||typeof valor!=='object')return [];
 const contenido='default' in valor?valor.default:valor;
 if(!contenido||typeof contenido!=='object'||!('casos' in contenido)||!Array.isArray(contenido.casos))return [];
 return contenido.casos;
}
export const catalogo={casos:leerCatalogo(datos)};
