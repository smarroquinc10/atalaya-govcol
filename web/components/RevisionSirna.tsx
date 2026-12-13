import {NotaSirna} from './NotaSirna';
export function RevisionSirna() {
  return <section id="sirna" className="my-6 border-t border-filete pt-4">
    <h2 className="titular text-titulo-2">Verificar correo entrante</h2>
    <p className="my-3">Revisión manual del despacho. Atalaya no recibe su correo institucional y no verifica al remitente ni su representación en el proceso.</p>
    <NotaSirna abogado={{nombre:"la solicitud recibida"}} />
    <ol className="list-decimal space-y-3 pl-6">
      <li>Revise la solicitud y los soportes en su buzón institucional.</li>
      <li>Consulte la información profesional en el portal de SIRNA.</li>
      <li>Confirme por separado el correo del solicitante y su participación en el expediente antes de decidir el acceso.</li>
    </ol>
    <a className="enlace-tactil" href="https://sirna.ramajudicial.gov.co/Paginas/Inicio.aspx" target="_blank" rel="noreferrer">Abrir SIRNA para la revisión (otra pestaña)</a>
    <p className="text-meta">Consultar el registro profesional no concede acceso al expediente. No hay una integración de verificación automática en esta pantalla.</p>
  </section>;
}
