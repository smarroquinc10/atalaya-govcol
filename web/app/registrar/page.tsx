import type { Metadata } from 'next';
import Link from 'next/link';
import { ConsultaEnVivo } from '@/components/Registro';
import { CargaMasiva } from '@/components/CargaMasiva';
import { MarcoVideo } from '@/components/video/BaseVideo';
import { ImportacionVideo } from '@/components/video/ModulosVideo';
export const metadata: Metadata = { title: 'Registrar varios procesos' };
export default function Registrar() {
  const configurado = Number(process.env.ATALAYA_LIMITE_LOTE ?? 20);
  const limite = Number.isSafeInteger(configurado) && configurado > 0 ? Math.min(configurado, 50) : 20;
  return <div className="video-route video-ui"><MarcoVideo ruta="/registrar"><section className="v-contenido" aria-labelledby="varios"><h1 id="varios">Registrar varios procesos</h1><CargaMasiva limite={limite} /><details><summary>Ver la animación de importación del video</summary><ImportacionVideo /></details><Link href="/bandeja">Volver a la bandeja</Link><details className="v-panel"><summary>Registrar un proceso · consulta individual</summary><ConsultaEnVivo /></details><p className="v-aviso">Atalaya no es canal oficial de notificación ni calcula términos oficiales. Verifique siempre en la fuente oficial.</p></section></MarcoVideo></div>;
}
