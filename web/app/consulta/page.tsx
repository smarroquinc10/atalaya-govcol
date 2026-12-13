import { ConsultaEnVivo } from "@/components/Registro";
import { ProcesosBasicos } from '@/components/ProcesosBasicos';
export default function Consulta() { return <div className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Consultar mi proceso</h1><p className="mt-3 text-ui">Atalaya no reemplaza a su abogado ni la notificación del despacho.</p><ConsultaEnVivo/><ProcesosBasicos/></div>; }
