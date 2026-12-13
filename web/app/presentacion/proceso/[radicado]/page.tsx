import {notFound} from 'next/navigation';
import {FichaVideo} from '@/components/video/FichaVideo';
import {procesosVideo} from '@/lib/video';
export default async function Pagina({params}:{params:Promise<{radicado:string}>}){
 const {radicado}=await params;
 if(!procesosVideo().some(p=>p.radicado===radicado))notFound();
 return <FichaVideo radicado={radicado}/>;
}
