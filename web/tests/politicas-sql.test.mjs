import {test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
const leer=nombre=>readFileSync(new URL('../../supabase/'+nombre,import.meta.url),'utf8');
test('las políticas aíslan casos y exigen responsables y suplentes activos',async()=>{
 const db=new PGlite();
 try {
  await db.exec("CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; GRANT USAGE ON SCHEMA auth TO authenticated; GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;");
  for(const nombre of ['202612120001_cuentas.sql','202612120002_politicas.sql','202612120004_carteras_aisladas.sql'])await db.exec(leer('migrations/'+nombre));
  // La versión correctiva puede repetirse sin alterar las políticas resultantes.
  await db.exec(leer('migrations/202612120004_carteras_aisladas.sql'));
  await db.exec(leer('tests/carteras.sql'));
 }finally{await db.close();}
});
