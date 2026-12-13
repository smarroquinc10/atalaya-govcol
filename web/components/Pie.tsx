import { MarcaGovcol } from "./marca/Marca";

/*
  Pie institucional sobre noche. Lleva AL-03 y AL-07 (docs/diseno/lenguaje.md), el código abierto
  y la procedencia de las cifras del reto que cita la portada.
*/
export function Pie() {
  return (
    <footer className="sobre-noche bg-noche text-noche-texto">
      <div className="mx-auto grid max-w-pagina gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-16">
        <div className="pie-marca lg:col-span-4">
          <MarcaGovcol tono="negativo" className="block h-auto w-full max-w-80" />
        </div>

        <div className="lg:col-span-5">
          <h2 className="text-meta font-semibold text-noche-texto">Alcance de Atalaya</h2>
          <p className="mt-3 max-w-lectura text-ui text-noche-texto-2">
            Atalaya no es un canal de notificación. Las notificaciones válidas son las que hace el despacho por los medios que señala la ley.
          </p>
          <p className="mt-3 max-w-lectura text-ui text-noche-texto-2">
            Atalaya no reemplaza la revisión en las plataformas oficiales. Cada dato identifica su fuente y ofrece el enlace al original cuando está disponible.
          </p>
          <p className="mt-3 text-ui text-noche-texto-2">Los términos se calculan según los datos registrados. Usted confirma la notificación y la norma; puede revisar los días contados y los días excluidos.</p>
          <p className="mt-3 text-ui text-noche-texto-2">Cuando se muestra Sin novedades, significa que la fuente respondió y no se detectaron cambios en los datos recibidos. Las consultas fallidas se informan por separado.</p>
          <p className="mt-3 text-ui text-noche-texto-2">Todos los perfiles pueden consultar la información pública de la fuente: partes, anotaciones y documentos. Se excluye lo que la fuente marca como reservado.</p>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-meta font-semibold text-noche-texto">El proyecto</h2>
          <p className="mt-3 text-ui">Proyecto independiente de Atalaya GovCol. No es un servicio de la Rama Judicial. Sin entidad responsable designada por convenio.</p>
          <p className="mt-3 text-ui">Canales de contacto institucional pendientes de habilitación. No se reciben solicitudes oficiales por este prototipo.</p>
          <ul className="mt-2">
            {[["/privacidad", "Privacidad y tratamiento de datos"], ["/terminos-de-uso", "Términos de uso"], ["/accesibilidad", "Accesibilidad"], ["/mapa-del-sitio", "Mapa del sitio"], ["/estado-fuentes", "Estado de las fuentes"], ["/seguridad", "Seguridad"]].map(([url, texto]) => <li key={url}><a className="enlace-tactil" href={url}>{texto}</a></li>)}
            <li>
              <a
                href="https://github.com/smarroquinc10/atalaya-govcol"
                className="inline-flex min-h-11 items-center text-ui text-noche-texto"
              >
                Código abierto en GitHub
              </a>
            </li>
          </ul>
          <p className="mt-3 text-meta text-noche-texto-2">
              Fuente: planteamiento oficial del reto de la Rama Judicial, GovCol 2026.
          </p>
        </div>
      </div>
      <div className="border-t border-noche-filete">
        <p className="mx-auto max-w-pagina px-4 py-4 font-mono text-micro text-noche-texto-2 sm:px-6 lg:px-8">
          Propuesta para el reto de la Rama Judicial. No reemplaza las plataformas oficiales ni la notificación del despacho.
        </p>
      </div>
    </footer>
  );
}
