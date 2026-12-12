/*
  Figura «Cómo funciona»: une el dibujo estático (servidor) con la parte viva (cliente).
  Los textos del lector salen de data/demo.ts; aquí no se escribe ningún dato nuevo.
*/
import { FUENTES } from "@/data/demo";
import { SIGLA } from "@/components/portada/siglas";
import { fechaHora24, hora24 } from "@/lib/formato";
import { ArteFuentes } from "./Arte";
import { FiguraViva, type FichaLector } from "./Viva";
import "./figura.css";

export function FiguraComoFunciona() {
  const fichas: FichaLector[] = FUENTES.map((f) => ({
    id: f.id,
    sigla: SIGLA[f.id],
    nombre: f.nombre,
    nombreCompleto: f.nombreCompleto,
    aporta: f.aporta,
    limite: f.limite,
    corrida:
      f.estado === "fallo"
        ? `No respondió en tres intentos; el último fue a las ${hora24(f.ultimoIntento)}. Lo último que se sabe de ${f.nombre} es de la consulta del ${fechaHora24(f.ultimoExito)}.`
        : `Respondió a las ${hora24(f.ultimoIntento)} (hora de Colombia) y su ficha pasó a la bandeja.`,
  }));
  return <FiguraViva arte={<ArteFuentes />} fichas={fichas} />;
}
