import type { FilaCarga } from "./carga";

export function leerEnSegundoPlano(bytes: ArrayBuffer, csv: boolean): Promise<FilaCarga[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./carga.worker.ts", import.meta.url), { type: "module" });
    const reloj = setTimeout(() => { worker.terminate(); reject(new Error("La lectura tardó demasiado. Divida el archivo e intente de nuevo.")); }, 60000);
    const terminar = () => { clearTimeout(reloj); worker.terminate(); };
    worker.onmessage = (e: MessageEvent<{filas: FilaCarga[]; error?: string}>) => { terminar(); if(e.data.error) reject(new Error(e.data.error)); else resolve(e.data.filas); };
    worker.onerror = () => { terminar(); reject(new Error("No se pudo leer el archivo en segundo plano.")); };
    worker.postMessage({bytes,csv},[bytes]);
  });
}
