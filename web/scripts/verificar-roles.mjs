// Ejecutar con Playwright instalado y Atalaya corriendo en ATALAYA_URL.
// No inicia servicios, instala paquetes ni consulta archivos de configuración privada.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import * as XLSX from 'xlsx';

const base=process.env.ATALAYA_URL??'http://localhost:3000';
const salida=path.resolve('../docs/implementacion/capturas-roles-2026-12-12');
const catalogo=JSON.parse(await readFile(new URL('../data/casos-reales.json',import.meta.url),'utf8'));
const navegador=await chromium.launch();
const informe=[];
await mkdir(salida,{recursive:true});

async function comprobar(page,nombre,ancho){
 const desborde=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 assert.equal(desborde,false,`${nombre}: desborde a ${ancho}px`);
 await page.screenshot({path:path.join(salida,`${nombre}-${ancho}.png`),fullPage:true});
}
async function cuenta(page,rol){
 await page.goto(base+'/ingresar');
 await page.getByLabel('Cuenta de ejemplo').selectOption(rol==='abogado'?'abogado-ejemplo':'despacho-ejemplo');
 await page.getByRole('button',{name:'Entrar con la cuenta de ejemplo'}).click();
 await page.waitForURL(rol==='abogado'?'**/bandeja':'**/despacho');
}

try{
 for(const ancho of [390,1440]){
  const contexto=await navegador.newContext({viewport:{width:ancho,height:960}});
  const page=await contexto.newPage();const errores=[];
  page.on('pageerror',e=>errores.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errores.push(m.text());});
  await page.goto(base);await comprobar(page,'portada',ancho);
  await cuenta(page,'abogado');await comprobar(page,'tablero-abogado',ancho);
  await page.getByRole('link',{name:'Cambiar de perfil',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:/Ciudadano/}).count(),0);
  await comprobar(page,'selector',ancho);
  await cuenta(page,'despacho_judicial');await comprobar(page,'tablero-juez',ancho);
  await page.goto(base+'/proceso/'+catalogo.casos[0].radicado);
  await page.getByRole('heading',{name:'Línea de tiempo'}).waitFor();
  await comprobar(page,'ficha',ancho);
  const verificar=page.getByRole('button',{name:/Ver verificación de/});
  if(await verificar.count()){
   await verificar.first().click();
   const dialogo=page.getByRole('dialog',{name:'Verificación del abogado'});
   const titulos=await dialogo.locator('h3').allTextContents();
   assert.deepEqual(titulos,['Verificación en SIRNA','Correo electrónico del abogado verificado']);
   await comprobar(page,'ficha-sirna',ancho);
   await page.keyboard.press('Escape');assert.equal(await dialogo.isVisible(),false);
   await verificar.first().click();await page.mouse.click(2,2);assert.equal(await dialogo.isVisible(),false);
  }else informe.push('Nota SIRNA: no hay abogados vinculados publicados para esta ficha; captura pendiente.');
  await page.goto(base+'/agenda');await comprobar(page,'agenda',ancho);
  for(const ruta of ['/consulta','/fuentes','/ayuda','/registrar','/terminos','/mi-cuenta']){
   await page.goto(base+ruta);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,ruta);
  }
  informe.push({ancho,errores});assert.deepEqual(errores,[],`Consola a ${ancho}px`);
  await contexto.close();
 }
 // Prueba de interacción aislada. Respuestas controladas con metadatos del catálogo,
 // separada de las capturas y de la comprobación real de disponibilidad.
 const contexto=await navegador.newContext();const page=await contexto.newPage();const pedidos=[];
 await page.route('**/api/consulta',async route=>{
  const {radicado}=route.request().postDataJSON();pedidos.push(radicado);
  const caso=catalogo.casos.find(c=>c.radicado===radicado);
  await route.fulfill({json:caso?.resultado??{ok:false,radicado,fuente:'CPNU',mensaje:'Fuente no disponible en la prueba'}});
 });
 await page.goto(base+'/consulta');const campo=page.getByLabel('Radicados a consultar');
 await campo.fill(catalogo.casos[0].radicado);await campo.press('Alt+Enter');
 assert.equal(await campo.inputValue(),catalogo.casos[0].radicado+'\n');
 await campo.press('Shift+Enter');assert.match(await campo.inputValue(),/\n\n$/);
 await campo.fill(catalogo.casos.slice(0,3).map(c=>c.radicado).join('\t'));
 await campo.press('Enter');await page.getByText('3 terminados',{exact:false}).waitFor();assert.equal(pedidos.length,3);
 await page.goto(base+'/consulta');pedidos.length=0;
 const libro=XLSX.utils.book_new();XLSX.utils.book_append_sheet(libro,XLSX.utils.aoa_to_sheet([['radicado'],...catalogo.casos.slice(0,3).map(c=>[c.radicado]),['incorrecto']]));
 await page.getByLabel('Subir Excel',{exact:true}).setInputFiles({name:'consulta.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:XLSX.write(libro,{type:'buffer',bookType:'xlsx'})});
 await page.getByText('3 terminados',{exact:false}).waitFor();assert.equal(pedidos.length,3);
 assert.match(await page.locator('body').innerText(),/1 filas descartadas/);
 await contexto.close();
}finally{
 await writeFile(path.join(salida,'verificacion.json'),JSON.stringify(informe,null,2));
 await navegador.close();
}
