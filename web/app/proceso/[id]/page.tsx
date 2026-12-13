import {Suspense} from 'react';
import {FichaProceso} from '@/components/FichaProceso';
import {FichaLocal} from '@/components/CarteraLocal';
import {LineaFases} from '@/components/LineaFases';
import {notFound} from 'next/navigation';
async function Contenido({params}:PageProps<'/proceso/[id]'>){const {id}=await params;if(id==='local')return <FichaLocal/>;if(!/^\d{23}$/.test(id))notFound();return <FichaProceso radicado={id}/>;}
export default function Pagina(props:PageProps<'/proceso/[id]'>){return <Suspense fallback={<div className="mx-auto max-w-pagina px-4 py-8"><p role="status">Cargando ficha…</p><LineaFases tipo="" actuaciones={[]} hoy=""/></div>}><Contenido {...props}/></Suspense>;}
