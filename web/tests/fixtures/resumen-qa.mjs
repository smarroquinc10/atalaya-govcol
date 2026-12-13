// Renderiza el componente real sin iniciar Next ni leer archivos de entorno.
import fs from 'node:fs';
import path from 'node:path';
import Module, {createRequire} from 'node:module';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const resolver = Module._resolveFilename;
Module._resolveFilename = function(id, ...args) {
  return resolver.call(this, id.startsWith('@/') ? path.resolve(id.slice(2)) : id, ...args);
};
for (const ext of ['.ts', '.tsx']) Module._extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: {jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true},
}).outputText, f);
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const cargar = Module._load;
Module._load = function(id, ...args) {
  if (id === 'next/navigation') return {usePathname: () => '/despacho', useRouter: () => ({})};
  return cargar.call(this, id, ...args);
};
const proceso = {radicado: '00000310300020269000100', // FICTICIO
  datos: {alias: 'DespachoFicticioConNombreSinEspacios'.repeat(4)}, novedades: [],
  resultado: {codigoDespacho:'000003103000',fuente: 'Rama Judicial vía Croma', despacho: 'Despacho ficticio', tipo: 'Proceso declarativo de responsabilidad contractual', actuaciones: []}};
if (process.argv[3] === 'fuente-directa') proceso.resultado.fuente = 'Consulta de Procesos de la Rama Judicial';
require('../../components/CarteraLocal.tsx').useCartera = () => ({procesos: [proceso], error: ''});
require('../../components/SesionCuenta.tsx').useCuenta = () => ({rol: 'despacho_judicial', codigoDespacho: '000003103000'}); // FICTICIO
if (process.argv[3] === 'recorrido') {
  const {procesosDemo, USUARIOS_DEMO} = require('../../lib/demo-cuentas.ts');
  require('../../components/CarteraLocal.tsx').useCartera = () => ({procesos: procesosDemo('despacho-ejemplo'), error: ''});
  require('../../components/SesionCuenta.tsx').useCuenta = () => USUARIOS_DEMO.find(c => c.id === 'despacho-ejemplo');
}
require('../../components/Entidad.tsx').RotuloDependencia = function RotuloPrueba() { return null; };
require('../../components/Entidad.tsx').useEntidades = () => ({estados: [], error: ''});
require('../../components/Dinamico.tsx').Dinamico = ({children}) => children;
const {TableroProfesional} = require('../../components/TableroProfesional.tsx');
const {Navegacion} = require('../../components/Navegacion.tsx');
const {AgendaConsolidada} = require('../../components/AgendaConsolidada.tsx');
const ruta = process.argv[2];
const Pagina = ruta ? require(`../../app/${ruta}/page.tsx`).default : null;
const html = renderToStaticMarkup(React.createElement(React.Fragment, null,
  React.createElement(Navegacion), React.createElement('main', null,
    Pagina ? React.createElement(Pagina) : React.createElement(React.Fragment, null,
      React.createElement(TableroProfesional), React.createElement(AgendaConsolidada)))));
const {compile} = require('tailwindcss');
const compilador = await compile(fs.readFileSync('app/globals.css', 'utf8'), {
  base: path.resolve('app'),
  loadStylesheet: async (id, base) => {
    const ruta = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : path.resolve(base, id);
    return {path: ruta, base: path.dirname(ruta), content: fs.readFileSync(ruta, 'utf8')};
  },
});
const clases = [...html.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/));
const css = compilador.build(clases);
process.stdout.write(JSON.stringify(`<!doctype html><style>${css}</style>${html}`));
