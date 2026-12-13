import {Suspense} from 'react';
import {FichaProceso} from '@/components/FichaProceso';
import {FichaLocal} from '@/components/CarteraLocal';
import {notFound} from 'next/navigation';
async function Contenido({params}:PageProps<'/proceso/[id]'>){const {id}=await params;if(id==='local')return <FichaLocal/>;if(!/^\d{23}$/.test(id))notFound();return <FichaProceso radicado={id}/>;}
export default function Pagina(props:PageProps<'/proceso/[id]'>){return <Suspense fallback={<p className="p-6">Cargando ficha…</p>}><Contenido {...props}/></Suspense>;}
