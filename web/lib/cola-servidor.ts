import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { ResultadoConsulta } from './cartera';

export function crearCola(archivo:string,ahora=Date.now) {
  mkdirSync(dirname(archivo),{recursive:true});const db=new DatabaseSync(archivo);
  db.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS lote(id TEXT PRIMARY KEY,presupuesto INTEGER NOT NULL,consumidos INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS trabajo(lote TEXT NOT NULL,radicado TEXT NOT NULL,estado TEXT NOT NULL DEFAULT 'pendiente',resultado TEXT,PRIMARY KEY(lote,radicado));");
  if(!db.prepare('PRAGMA table_info(lote)').all().some(c=>c.name==='dia'))db.exec("ALTER TABLE lote ADD COLUMN dia TEXT NOT NULL DEFAULT ''");
  if(!db.prepare('PRAGMA table_info(trabajo)').all().some(c=>c.name==='iniciado'))db.exec('ALTER TABLE trabajo ADD COLUMN iniciado INTEGER NOT NULL DEFAULT 0');
  const dia=()=>new Date(ahora()).toISOString().slice(0,10);
  function recuperar() {
    const resultado=JSON.stringify({ok:false,mensaje:'Consulta interrumpida; el crédito pudo consumirse. Se conserva el intento y no se repite automáticamente.'});
    db.prepare("UPDATE trabajo SET estado='hecha',resultado=? WHERE estado='consultando' AND iniciado<?").run(resultado,ahora()-120000);
    db.prepare('UPDATE lote SET consumidos=0,dia=? WHERE dia<>?').run(dia(),dia());
  }
  function encolar(token:string,radicados:string[],presupuesto:number) {
    if(!token||!Number.isSafeInteger(presupuesto)||presupuesto<1||!radicados.every(r=>/^\d{23}$/.test(r)))throw Error('Cola inválida');
    const id=createHash('sha256').update(token).digest('hex');
    db.exec('BEGIN IMMEDIATE');
    try {db.prepare('INSERT OR IGNORE INTO lote(id,presupuesto) VALUES(?,?)').run(id,presupuesto);for(const r of radicados)db.prepare('INSERT OR IGNORE INTO trabajo(lote,radicado) VALUES(?,?)').run(id,r);db.exec('COMMIT');return id;}catch(e){db.exec('ROLLBACK');throw e;}
  }
  function tomar(id:string):string|null {
    db.exec('BEGIN IMMEDIATE');
    try {
      recuperar();
      const activas=db.prepare("SELECT COUNT(*) AS n FROM trabajo WHERE estado='consultando'").get();
      if(Number(activas?.n)>=4){db.exec('ROLLBACK');return null;}
      const lote=db.prepare('SELECT * FROM lote WHERE id=?').get(id);
      const trabajo=db.prepare("SELECT radicado FROM trabajo WHERE lote=? AND estado='pendiente' ORDER BY rowid LIMIT 1").get(id);
      if(!lote||!trabajo||Number(lote.consumidos)>=Number(lote.presupuesto)){db.exec('ROLLBACK');return null;}
      const rad=String(trabajo.radicado);
      db.prepare("UPDATE trabajo SET estado='consultando',iniciado=? WHERE lote=? AND radicado=?").run(ahora(),id,rad);
      db.prepare('UPDATE lote SET consumidos=consumidos+1 WHERE id=?').run(id);db.exec('COMMIT');return rad;
    }catch(e){db.exec('ROLLBACK');throw e;}
  }
  function terminar(id:string,rad:string,resultado:ResultadoConsulta) {db.prepare("UPDATE trabajo SET estado='hecha',resultado=? WHERE lote=? AND radicado=? AND estado='consultando'").run(JSON.stringify(resultado),id,rad);}
  function estado(id:string) {return db.prepare('SELECT radicado,estado,resultado FROM trabajo WHERE lote=? ORDER BY rowid').all(id).map(r=>({radicado:String(r.radicado),estado:String(r.estado),resultado:r.resultado?JSON.parse(String(r.resultado)) as ResultadoConsulta:undefined}));}
  const lotes=()=>{recuperar();return db.prepare("SELECT id FROM lote WHERE consumidos<presupuesto AND EXISTS(SELECT 1 FROM trabajo WHERE trabajo.lote=lote.id AND estado='pendiente')").all().map(r=>String(r.id));};
  return {encolar,tomar,terminar,estado,lotes,cerrar:()=>db.close()};
}
export async function procesarCola(cola:ReturnType<typeof crearCola>,id:string,consultar:(rad:string)=>Promise<ResultadoConsulta>,fin=Infinity) {
  async function trabajador() {
    while(Date.now()+55000<fin) {
      const rad=cola.tomar(id);if(!rad)return;
      let resultado:ResultadoConsulta;
      try {resultado=await consultar(rad);}catch{resultado={ok:false,radicado:rad,mensaje:'No se pudo completar la consulta; requiere revisión antes de gastar otro crédito.'};}
      cola.terminar(id,rad,resultado);
    }
  }
  await Promise.all(Array.from({length:4},()=>trabajador()));
}
