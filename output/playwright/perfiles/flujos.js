async (page) => {
  const root='http://localhost:3109';
  const resultados=[];
  const revisar=async(correo,ruta,prohibida)=>{
    await page.goto(`${root}/ingresar`);
    const form=page.locator('form');
    if(await form.locator('select').count()) throw new Error('Ingreso pide rol');
    await page.getByRole('textbox',{name:'Correo',exact:true}).fill(correo);
    await page.getByRole('button',{name:'Ingresar',exact:true}).click();
    await page.waitForURL(`**${ruta}`);
    await page.goto(`${root}/mi-cuenta`);
    await page.getByRole('heading',{name:'Mi cuenta',exact:true}).waitFor();
    await page.goto(`${root}${prohibida}`);
    await page.getByRole('heading',{name:'Esta página no está disponible para su perfil'}).waitFor();
    resultados.push(`${correo}: ingreso y bloqueo correctos`);
  };
  for(const [correo,ruta,prohibida] of [
    ['ciudadano@example.com','/consulta','/registrar'],
    ['abogado1@example.com','/bandeja','/organizacion'],
    ['socia@example.com','/bandeja','/despacho'],
    ['abogado2@example.com','/bandeja','/organizacion'],
    ['jefe@example.com','/bandeja','/despacho'],
    ['auditor@example.com','/bandeja','/terminos'],
    ['despacho@example.com','/despacho','/cartera']
  ]) await revisar(correo,ruta,prohibida);
  await page.goto(`${root}/crear-cuenta`);
  await page.getByRole('textbox',{name:'Nombre',exact:true}).fill('Persona Ficticia de Prueba');
  await page.getByRole('textbox',{name:'Correo',exact:true}).fill('prueba-ciudadana@example.com');
  await page.getByRole('textbox',{name:'Ciudad',exact:true}).fill('Ciudad Ficticia');
  await page.getByRole('combobox',{name:'¿Cómo participa en el proceso?'}).selectOption('Otro');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Crear mi cuenta',exact:true}).click();
  await page.waitForURL('**/consulta');
  await page.goto(`${root}/mi-cuenta`);
  await page.getByRole('button',{name:'Cerrar sesión',exact:true}).click();
  await page.waitForURL('**/ingresar');
  await page.getByRole('textbox',{name:'Correo',exact:true}).fill('prueba-ciudadana@example.com');
  await page.getByRole('button',{name:'Ingresar',exact:true}).click();
  await page.waitForURL('**/consulta');
  resultados.push('Alta ciudadana, cierre y reingreso correctos');
  return resultados;
}
