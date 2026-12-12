/* eslint-disable @next/next/no-img-element -- logo oficial en SVG, servido tal cual desde public/ */

/*
  Barra superior GOV.CO, según la Biblioteca de componentes GOV.CO v4 de MinTIC
  (cdn.www.gov.co/v4/transversal/barrasuperior y la clase .barra-superior-govco de
  cdn.www.gov.co/layout/v4/all.css, leídas el 12 dic. 2026):
  - 48 px de alto (3rem), fondo #3366CC, logo blanco de 136 × 30 px que enlaza a https://www.gov.co/.
  - Foco: contorno blanco. En celular (< 992 px) el logo va centrado.
  - Área activa del enlace: 44 px de alto como mínimo (WCAG 2.5.8 y la guía).
  El ícono de idioma de la guía se omite hasta que exista una versión en inglés: un control que no
  lleva a ninguna parte incumpliría WCAG 2.4.4.
  El azul #3366CC vive solo aquí (token govco); ningún otro componente lo usa.
*/
export function BarraGovco() {
  return (
    <div className="bg-govco">
      <div className="mx-auto flex h-12 max-w-pagina items-center justify-center px-4 lg:justify-start lg:px-8">
        <a
          href="https://www.gov.co/"
          className="barra-govco-enlace inline-flex min-h-11 items-center px-1"
          aria-label="Ir al portal GOV.CO (sitio externo)"
        >
          <img src="/govco/logo-govco.svg" alt="" width={136} height={30} className="block h-7.5 w-34" />
        </a>
      </div>
    </div>
  );
}
