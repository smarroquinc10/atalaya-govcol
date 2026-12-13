import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, f);

test('entidad 31 con especialidad 03 es civil y no enruta a SAMAI', () => {
  const { fuenteRadicado } = require('../lib/radicado.ts');
  assert.equal(fuenteRadicado('11001310301220259045600'), 'Rama Judicial');
  assert.equal(fuenteRadicado('76001333300720259007800'), 'SAMAI');
});

test('exportación neutraliza fórmulas en Excel y conserva fecha de corte', () => {
  const { crearLibro } = require('../lib/carga.ts');
  const XLSX = require('xlsx');
  const filas = ['=CMD()', '+SUM(1)', '-1', '@SUM(1)'].map(alias => ({alias, radicado:'11001310301220259045600'}));
  const libro = crearLibro(filas);
  const datos = XLSX.utils.sheet_to_json(libro.Sheets.Procesos);
  for (const [i, fila] of datos.entries()) {
    assert.equal(fila.alias, "'" + filas[i].alias);
    assert.ok(fila['fecha de corte']);
    assert.equal(fila['estado de las fuentes'], 'Sin consultar');
  }
});

test('una fila corrupta no impide importar las otras 299', () => {
  const { validarFilas } = require('../lib/carga.ts');
  const filas = Array.from({length:300}, (_,i) => ({radicado:`0000000000002099${String(i).padStart(5,'0')}00`}));
  filas[17].radicado = 'incorrecto';
  const resultado = validarFilas(filas);
  assert.equal(resultado.filter(f=>f.estado==='valida').length,299);
  assert.equal(resultado[17].estado,'error');
});

test('cambio de fecha conserva identidad, historial y reabre revisión', () => {
  const { novedadesResultado, unirNovedades } = require('../lib/cartera.ts');
  const resultado = {ok:true,fuente:'SAMAI',actuaciones:[{idExterno:'a',orden:1,fecha:'2026-01-01',tipo:'Auto',anotacion:'Original',conDocumentos:false},{idExterno:'b',orden:2,fecha:'2026-01-01',tipo:'Auto',conDocumentos:false}]};
  const anteriores = novedadesResultado(resultado).map(n=>({...n,leida:true}));
  const nuevas = novedadesResultado({...resultado,actuaciones:[{...resultado.actuaciones[0],fecha:'2026-01-02'},resultado.actuaciones[1]]});
  const unidas = unirNovedades(anteriores,nuevas);
  assert.equal(unidas.length,2);
  assert.equal(unidas[0].id,anteriores[0].id);
  assert.equal(unidas[0].estadoPublicacion,'corregida');
  assert.equal(unidas[0].historial[0].fecha,'2026-01-01');
  assert.equal(unidas[0].leida,false);
  assert.equal(unirNovedades(unidas,nuevas)[0].historial.length,1);
});

test('la reserva de origen no expone metadatos en lotes', () => {
  const { normalizarConsulta } = require('../lib/consulta-servidor.ts');
  const resultado = normalizarConsulta({found:true,primary_case:{is_private:true,court:'Despacho secreto'},actions:[],parties:[{name:'Parte reservada'}]},'11001310301220259045600');
  assert.equal(resultado.reservado,true);
  assert.equal(resultado.despacho,undefined);
  assert.equal(resultado.totalActuaciones,undefined);
  assert.equal(resultado.partes,undefined);
});

test('fases y percentiles solo usan observaciones suficientes', () => {
  const { estimarFase, estimarDuracion, lineaTemporal } = require('../lib/fases.ts');
  assert.equal(estimarFase('civil',[{tipo:'Auto admite demanda'}]),'admisión');
  assert.equal(estimarFase('civil',[{tipo:'Auto admite demanda'}],'Sentencia'),'sentencia');
  assert.equal(estimarFase('civil',[{tipo:'Auto admite demanda'}],'Sin dato'),'admisión');
  const muestras = Array.from({length:5},(_,i)=>({proceso:String(i),tipo:'civil',fase:'admisión',dias:i+1}));
  assert.equal(estimarDuracion(muestras.slice(0,4),'civil','admisión'),null);
  assert.deepEqual(estimarDuracion(muestras,'civil','admisión'),{n:5,p25:2,mediana:3,p75:4});
  assert.equal(lineaTemporal('civil',[{id:'a',fecha:'2026-01-01',tipo:'Demanda'},{id:'b',fecha:'2026-01-05',tipo:'Auto admite'}],'2026-01-15')[0].dias,4);
});

test('registro profesional requiere tarjeta, nombre, correo y autorización', () => {
  const { validarRegistro, permite } = require('../lib/cuentas.ts');
  const datos = {nombre:'Ciudadano Ficticio',correo:'ciudadano@example.com',perfil:'abogado',tarjeta:'FICTICIA-1',autoriza:true};
  assert.equal(validarRegistro(datos).length,0);
  assert.ok(validarRegistro({...datos,nombre:''}).length);
  assert.ok(validarRegistro({...datos,autoriza:false}).length);
  assert.equal(permite('ciudadano','revisar',{propio:true,misma_organizacion:true}),false);
  assert.equal(permite('abogado','revisar',{propio:true,misma_organizacion:true}),true);
  assert.equal(permite('abogado','revisar',{}),false);
});

test('línea base conserva historial y revisión masiva permite deshacer', () => {
  const { lineaBase, revisarLote, deshacerLote }=require('../lib/revisiones.ts');
  const novedades=Array.from({length:300},(_,i)=>({id:String(i),fecha:'2026-12-11',leida:false,anexos:[],tipo:'Auto'}));
  const base=lineaBase(novedades,'2026-12-12','usuario-demo');
  assert.equal(base.novedades.length,300);
  assert.equal(base.novedades.filter(n=>!n.revisada).length,0);
  assert.equal(base.bitacora.length,300);
  const lote=revisarLote(novedades,novedades.slice(0,50).map(n=>n.id),'usuario-demo','bandeja','2026-12-12T12:00:00Z');
  assert.equal(lote.novedades.filter(n=>n.revisada).length,50);
  const deshecho=deshacerLote(lote.novedades,lote.bitacora,'usuario-demo','2026-12-12T12:01:00Z');
  assert.equal(deshecho.novedades.filter(n=>n.revisada).length,0);
  assert.equal(deshecho.bitacora.length,50);
});

test('10.000 procesos: filtros Y entre grupos, O dentro y conteos', () => {
  const { IndiceCartera }=require('../lib/filtros.ts');
  const procesos=Array.from({length:10000},(_,i)=>({radicado:String(i),datos:{'tipo de proceso':i%2?'civil':'laboral',cliente:i%3?'Cliente A':'Cliente B'},novedades:[],resultado:{ok:true,encontrado:true,despacho:i%5?'Despacho A':'Despacho B'}}));
  const indice=new IndiceCartera(procesos);
  const filtrados=indice.filtrar({tipo:['civil'],despacho:['Despacho A']});
  assert.equal(filtrados.length,4000);
  assert.equal(indice.filtrar({tipo:['civil','laboral']}).length,10000);
  assert.equal(indice.conteos('tipo',{}).get('civil'),5000);
  assert.equal(indice.filtrar({tipo:['civil'],despacho:['Despacho inexistente']}).length,0);
});

test('perfiles conservan el espejo público y excluyen datos privados ajenos',()=>{
  const { proyectarProceso }=require('../lib/perfiles.ts');
  const proceso={radicado:'11001310301220259045600',partes:[{nombre:'Persona Ficticia'}],actuaciones:[{anotacion:'Texto público íntegro',anexos:[{url:'https://example.com/auto.pdf'}]}],notas:'Nota privada',usuario_id:'abogado-demo',cartera:'privada',bitacora:['evento']};
  for(const rol of ['ciudadano','despacho_judicial','cliente_invitado']) {
    const p=proyectarProceso(rol,proceso);
    assert.deepEqual(p.partes,proceso.partes);assert.deepEqual(p.actuaciones,proceso.actuaciones);
    assert.equal(p.notas,undefined);assert.equal(p.usuario_id,undefined);assert.equal(p.cartera,undefined);
  }
  assert.deepEqual(proyectarProceso('socio',{...proceso,reservado:true}),{reservado:true});
});

test('solo una respuesta completa confirma que una actuación dejó de publicarse',()=>{
  const { unirCartera,novedadesResultado }=require('../lib/cartera.ts');
  const r={ok:true,encontrado:true,fuente:'SAMAI',totalActuaciones:2,actuaciones:[{idExterno:'a',fecha:'2026-01-01',tipo:'Auto'},{idExterno:'b',fecha:'2026-01-02',tipo:'Auto'}]};
  const p={radicado:'76001333300720259007800',datos:{},resultado:r,novedades:novedadesResultado(r)};
  const parcial={...r,actuaciones:r.actuaciones.slice(0,1)};
  const completo={...parcial,totalActuaciones:1};
  assert.notEqual(unirCartera([p],[{...p,resultado:parcial,novedades:novedadesResultado(parcial)}])[0].novedades[1].estadoPublicacion,'ya_no_publicada');
  assert.equal(unirCartera([p],[{...p,resultado:completo,novedades:novedadesResultado(completo)}])[0].novedades[1].estadoPublicacion,'ya_no_publicada');
});
