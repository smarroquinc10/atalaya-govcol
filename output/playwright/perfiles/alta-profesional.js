async (page) => {
  const root='http://localhost:3109';
  await page.getByRole('textbox',{name:'Nombre',exact:true}).fill('Abogada Ficticia de Prueba');
  await page.getByRole('textbox',{name:'Correo',exact:true}).fill('prueba-abogada@example.com');
  await page.getByRole('textbox',{name:'Tarjeta profesional ficticia',exact:true}).fill('FICTICIA-1');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Solicitar perfil profesional',exact:true}).click();
  await page.waitForURL('**/bandeja');
  await page.goto(`${root}/mi-cuenta`);
  await page.getByText('Pendiente · Cuenta ficticia',{exact:true}).waitFor();
  return 'Alta profesional con verificación pendiente correcta';
}
