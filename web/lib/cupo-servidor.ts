import { DatabaseSync } from "node:sqlite";
import { createHmac, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

/** Una base persistente compartida por todos los workers del mismo servidor. Nunca recibe radicados. */
export function crearCupo(archivo: string, limiteDia: number, limiteIp: number) {
  mkdirSync(dirname(archivo), { recursive: true });
  const db = new DatabaseSync(archivo);
  db.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS cupo(dia TEXT NOT NULL, sujeto TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY(dia,sujeto)); CREATE TABLE IF NOT EXISTS configuracion(id TEXT PRIMARY KEY, valor TEXT NOT NULL);");
  db.prepare("INSERT OR IGNORE INTO configuracion VALUES('sal', ?)").run(randomBytes(32).toString("hex"));
  const sal = String(db.prepare("SELECT valor FROM configuracion WHERE id='sal'").get()!.valor);
  const contar = db.prepare("SELECT n FROM cupo WHERE dia=? AND sujeto=?");
  const sumar = db.prepare("INSERT INTO cupo(dia,sujeto,n) VALUES(?,?,?) ON CONFLICT(dia,sujeto) DO UPDATE SET n=n+excluded.n");
  const consumido = (dia: string, sujeto: string) => Number(contar.get(dia, sujeto)?.n ?? 0);
  async function reservar(ip: string, cantidad: number, dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date())) {
    if (!Number.isSafeInteger(cantidad) || cantidad < 1) return false;
    const sujeto = createHmac("sha256", sal).update(`${dia}:${ip}`).digest("hex");
    db.exec("BEGIN IMMEDIATE");
    try {
      const global = consumido(dia, "global"); const individual = consumido(dia, sujeto);
      if (global + cantidad > limiteDia || individual + cantidad > limiteIp) { db.exec("ROLLBACK"); return false; }
      sumar.run(dia, "global", cantidad); sumar.run(dia, sujeto, cantidad);
      db.prepare("DELETE FROM cupo WHERE dia < ?").run(dia);
      db.exec("COMMIT"); return true;
    } catch (e) { db.exec("ROLLBACK"); throw e; }
  }
  function disponible(ip: string, dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date())) {
    const sujeto = createHmac("sha256", sal).update(`${dia}:${ip}`).digest("hex");
    return Math.max(0, Math.min(limiteDia - consumido(dia, "global"), limiteIp - consumido(dia, sujeto)));
  }
  return { reservar, disponible, cerrar: () => db.close() };
}
