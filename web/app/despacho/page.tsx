import { Despacho } from '@/components/Despacho';
import { Dinamico } from '@/components/Dinamico';
import { SirnaVideo } from '@/components/video/SirnaVideo';
import { MarcoVideo } from '@/components/video/BaseVideo';
export default function Pagina() { return <div className="video-route video-ui"><MarcoVideo ruta="/despacho"><SirnaVideo /></MarcoVideo><details className="v-cartera-real" open><summary>Juzgado · Rama Judicial · procesos del despacho</summary><Dinamico><Despacho /></Dinamico></details></div>; }
