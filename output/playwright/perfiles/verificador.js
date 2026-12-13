async (page) => {
  const antes=await page.evaluate(()=>JSON.stringify({...localStorage}));
  await page.getByRole('textbox',{name:'Remitente',exact:true}).fill('abogado1@example.com');
  await page.getByRole('textbox',{name:'Radicado ficticio',exact:true}).fill('00000310300020259000100');
  await page.getByRole('button',{name:'Verificar remitente',exact:true}).click();
  await page.getByText('Abogado inscrito y vigente · Resultado simulado.',{exact:true}).waitFor();
  await page.getByRole('textbox',{name:'Remitente',exact:true}).fill('desconocido@example.com');
  await page.getByRole('button',{name:'Verificar remitente',exact:true}).click();
  await page.getByText('No figura · Resultado simulado.',{exact:true}).waitFor();
  const despues=await page.evaluate(()=>JSON.stringify({...localStorage}));
  if(antes!==despues) throw new Error('El verificador guardó datos');
  await page.reload();
  if(await page.getByRole('textbox',{name:'Remitente',exact:true}).inputValue()) throw new Error('Remitente persistido');
  return 'Verificador simulado: positivo, negativo y ausencia de persistencia correctos';
}
