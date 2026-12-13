import semilla from '../data/semilla.json';
export function procesosDespacho(codigo:string) {
  const propios=semilla.carteras.filter(p=>p.radicado.startsWith(codigo));
  return [...new Map(propios.map(p=>[p.radicado,p])).values()];
}
export function verificarRemitente(correo:string,radicado:string):string {
  if(!/^[^\s@]+@example\.com$/.test(correo)) throw new Error('Use un remitente ficticio @example.com.');
  if(!semilla.carteras.some(p=>p.radicado===radicado)) throw new Error('Use uno de los radicados ficticios del consolidado.');
  return ['abogado1@example.com','abogado2@example.com','abogado3@example.com'].includes(correo.toLowerCase())?'Abogado inscrito y vigente':'No figura';
}
