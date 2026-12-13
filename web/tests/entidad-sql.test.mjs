import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';

test('RLS de entidades aísla perfiles e impide cambiar propietarios',async()=>{
 const db=new PGlite();
 const uid=n=>`00000000-0000-0000-0000-${String(n).padStart(12,'0')}`;
 const entrar=async n=>{await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${uid(n)}',false);`);};
 const total=async tabla=>(await db.query(`select count(*)::int as n from public.${tabla}`)).rows[0].n;
 try{
  await db.exec("create role anon; create role authenticated; create schema auth; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;");
  for(const nombre of ['202612120001_cuentas.sql','202612120002_politicas.sql','202612120004_carteras_aisladas.sql','202612120005_entidades.sql','202612130006_entidades_seguras.sql'])await db.exec(readFileSync(new URL('../../supabase/migrations/'+nombre,import.meta.url),'utf8'));
  for(const [n,rol] of [[1,'entidad_admin'],[2,'entidad_admin'],[3,'abogado'],[4,'abogado'],[5,'despacho_judicial']])await db.query('insert into usuarios(id,nombre,correo,rol) values ($1,$2,$3,$4)',[uid(n),'Ejemplo',`${n}@example.com`,rol]);
  await db.exec(`insert into entidades values ('e1','${uid(1)}','Ejemplo uno'),('e2','${uid(2)}','Ejemplo dos'); insert into dependencias values ('d1','e1','Uno'),('d2','e1','Dos'),('d3','e2','Tres'); insert into miembros values ('${uid(3)}','e1','d1'),('${uid(4)}','e1','d2'); insert into procesos values (1,'00000000000020990000100','Ejemplo','civil','civil','Ejemplo',false); insert into asignaciones_proceso values ('e1','${uid(3)}','d1','00000000000020990000100');`);
  await entrar(1);
  await assert.rejects(db.exec(`select public.es_abogado('${uid(3)}')`),/permission denied/);
  await db.exec(`insert into miembros values ('${uid(3)}','e1','d2')`);
  await db.exec(`delete from miembros where usuario_id='${uid(3)}' and dependencia_id='d2'`);
  await assert.rejects(db.exec(`insert into miembros values ('${uid(3)}','e1','d3')`),/row-level security/);
  assert.equal(await total('dependencias'),2);assert.equal(await total('asignaciones_proceso'),1);
  await db.exec("update dependencias set nombre='Renombrada' where id='d1'");
  for(const tabla of ['entidades','dependencias','miembros','asignaciones_proceso'])await assert.rejects(db.exec(`update ${tabla} set entidad_id='e2' where entidad_id='e1'`),/entidad propietaria/);
  for(const tabla of ['entidades','miembros','asignaciones_proceso'])await assert.rejects(db.exec(`update ${tabla} set usuario_id='${uid(2)}' where entidad_id='e1'`),/usuario propietario/);
  await assert.rejects(db.exec("insert into dependencias values ('invasion','e2','Ajena')"),/row-level security/);
  await assert.rejects(db.exec(`insert into miembros values ('${uid(5)}','e1','d1')`),/row-level security/);
  await db.exec('reset role');await db.exec("update procesos set reservado_fuente=true where id=1");await entrar(1);assert.equal(await total('asignaciones_proceso'),0);
  await assert.rejects(db.exec(`insert into asignaciones_proceso values ('e1','${uid(3)}','d1','00000000000020990000100')`),/row-level security/);
  await db.exec('reset role');await db.exec("update procesos set reservado_fuente=false where id=1");
  await entrar(3);assert.equal(await total('dependencias'),1);assert.equal(await total('asignaciones_proceso'),1);
  await entrar(4);assert.equal(await total('dependencias'),1);assert.equal(await total('asignaciones_proceso'),0);
  await entrar(2);assert.equal(await total('dependencias'),1);assert.equal(await total('asignaciones_proceso'),0);
  await entrar(5);for(const tabla of ['entidades','dependencias','miembros','asignaciones_proceso'])assert.equal(await total(tabla),0);
  await entrar(1);await db.exec("update miembros set dependencia_id='d2' where dependencia_id='d1'");
  assert.equal((await db.query('select dependencia_id from asignaciones_proceso')).rows[0].dependencia_id,'d2');
  await db.exec("delete from dependencias where id='d2'");assert.equal(await total('asignaciones_proceso'),0);
 }finally{await db.close();}
});
