import { Despacho } from '@/components/Despacho';
import { Dinamico } from '@/components/Dinamico';
import { SirnaVideo } from '@/components/video/SirnaVideo';
import { MarcoVideo } from '@/components/video/BaseVideo';
export default function Pagina() { return <div className="video-route video-ui"><p className="mx-auto max-w-pagina px-4 py-4">Qué está viendo: los procesos públicos del Juzgado 005 Civil del Circuito de Manizales (170013103005), sus fechas publicadas y la consulta profesional en SIRNA.</p><MarcoVideo ruta="/despacho"><SirnaVideo /></MarcoVideo><details className="v-cartera-real" open><summary>Juzgado · Rama Judicial · procesos del despacho</summary><Dinamico><Despacho /></Dinamico></details></div>; }
