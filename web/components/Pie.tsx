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
          <h2 className="text-meta font-semibold text-noche-texto">Lo que Atalaya no es</h2>
          <p className="mt-3 max-w-lectura text-ui text-noche-texto-2">
            Atalaya no es un canal de notificación. Las notificaciones válidas son las que hace el despacho por los medios que señala la ley.
          </p>
          <p className="mt-3 max-w-lectura text-ui text-noche-texto-2">
            Atalaya no reemplaza la revisión en las plataformas oficiales. Cada dato enlaza a la plataforma de donde salió.
          </p>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-meta font-semibold text-noche-texto">El proyecto</h2>
          <ul className="mt-2">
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
            Las cifras de la portada provienen del planteamiento oficial del reto de la Rama Judicial. El reto no publica su fecha de corte.
          </p>
        </div>
      </div>
      <div className="border-t border-noche-filete">
        <p className="mx-auto max-w-pagina px-4 py-4 font-mono text-micro text-noche-texto-2 sm:px-6 lg:px-8">
          Propuesta para el reto de la Rama Judicial. Prototipo con datos ficticios. Diciembre de 2026.
        </p>
      </div>
    </footer>
  );
}
