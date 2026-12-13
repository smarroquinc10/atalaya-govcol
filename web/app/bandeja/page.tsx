import { TableroProfesional } from '@/components/TableroProfesional';
import { Dinamico } from '@/components/Dinamico';
import { BandejaVideo } from '@/components/video/BandejaVideo';
export default function Pagina() { return <div className="video-route"><BandejaVideo completa /><details className="v-cartera-real" open><summary>Mi cartera guardada · consultas y seguimiento</summary><p>Los controles siguientes trabajan con sus procesos guardados. Los ejemplos del video permanecen separados.</p><Dinamico><TableroProfesional /></Dinamico></details></div>; }
