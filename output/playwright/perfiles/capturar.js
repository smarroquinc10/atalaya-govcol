async (page) => {
  const root = 'http://localhost:3109';
  const out = 'output/playwright/perfiles';
  await page.goto(root+'/ingresar');
  await page.evaluate(()=>{localStorage.removeItem('atalaya.demo.cuenta');});
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:900});
    for (const route of ['ingresar','crear-cuenta']) {
      await page.goto(`${root}/${route}`);
      await page.getByRole('heading',{name:route==='ingresar'?'Ingresar':'Crear cuenta',exact:true}).waitFor();
      await page.screenshot({path:`${out}/${route}-${width}.png`,fullPage:true});
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) throw new Error(`Desborde ${route} ${width}`);
    }
  }
  await page.goto(`${root}/ingresar`);
  await page.getByRole('textbox',{name:'Correo',exact:true}).fill('despacho@example.com');
  await page.getByRole('button',{name:'Ingresar',exact:true}).click();
  await page.waitForURL('**/despacho');
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:900});
    for (const route of ['mi-cuenta','despacho']) {
      await page.goto(`${root}/${route}`);
      await page.getByRole('heading',{name:route==='despacho'?'Mi despacho':'Mi cuenta',exact:true}).waitFor();
      await page.screenshot({path:`${out}/${route}-${width}.png`,fullPage:true});
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) throw new Error(`Desborde ${route} ${width}`);
    }
  }
  console.log('Ocho capturas guardadas, sin desborde horizontal. Ingreso de despacho por correo correcto.');
}
