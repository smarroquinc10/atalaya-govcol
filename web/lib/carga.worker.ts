import { leerArchivo } from "./carga";

self.onmessage = (evento: MessageEvent<{ bytes: ArrayBuffer; csv: boolean }>) => {
  try { self.postMessage({ filas: leerArchivo(evento.data.bytes, evento.data.csv) }); }
  catch (error) { self.postMessage({ error: error instanceof Error ? error.message : "No se pudo leer el archivo." }); }
};
