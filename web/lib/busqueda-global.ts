export function radicadoBusqueda(entrada: string): string | null {
  const radicado = entrada.replace(/[\s-]/g, '');
  return /^[0-9]{23}$/.test(radicado) ? radicado : null;
}
