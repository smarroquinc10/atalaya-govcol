import {notFound} from 'next/navigation';
import {FichaVideo} from '@/components/video/FichaVideo';
import {procesosVideo} from '@/lib/video';
export function generateStaticParams(){return [...new Set([...procesosVideo(1),...procesosVideo(2)].map(p=>p.radicado))].map(radicado=>({radicado}));}
export default async function Pagina({params}:{params:Promise<{radicado:string}>}){
 const {radicado}=await params;
 if(![...procesosVideo(1),...procesosVideo(2)].some(p=>p.radicado===radicado))notFound();
 return <FichaVideo radicado={radicado}/>;
}
