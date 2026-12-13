/** Cabeceras fijadas por el proxy de confianza; el prefijo del cliente no identifica al visitante. */
export function ipCliente(headers: Headers): string {
  return headers.get('x-real-ip')?.trim() || headers.get('x-vercel-forwarded-for')?.split(',').at(-1)?.trim() || headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'sin-ip';
}

export function oficial(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  try {
    const u = new URL(v);
    const host = ['ramajudicial.gov.co','consejodeestado.gov.co'].some(d => u.hostname === d || u.hostname.endsWith(`.${d}`));
    return u.protocol === 'https:' && host && !u.username && !u.password && (!u.port || u.port === '443') ? u.href : null;
  } catch { return null; }
}

export async function leerCuerpoLimitado(r: Request, limite = 8192): Promise<string> {
  if (Number(r.headers.get('content-length')) > limite) throw new RangeError('Cuerpo excesivo');
  const lector = r.body?.getReader();
  if (!lector) return '';
  const decoder = new TextDecoder(); let bytes = 0; let texto = '';
  try {
    while (true) {
      const {done,value} = await lector.read();
      if (done) return texto + decoder.decode();
      bytes += value.byteLength;
      if (bytes > limite) { await lector.cancel(); throw new RangeError('Cuerpo excesivo'); }
      texto += decoder.decode(value,{stream:true});
    }
  } finally { lector.releaseLock(); }
}
