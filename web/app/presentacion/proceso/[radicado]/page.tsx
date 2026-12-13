import {notFound} from 'next/navigation';
import {FichaVideo} from '@/components/video/FichaVideo';
import {procesosVideo} from '@/lib/video';
export function generateStaticParams(){return procesosVideo().map(p=>({radicado:p.radicado}));}
export default async function Pagina({params}:{params:Promise<{radicado:string}>}){
 const {radicado}=await params;
 if(!procesosVideo().some(p=>p.radicado===radicado))notFound();
 return <FichaVideo radicado={radicado}/>;
}
