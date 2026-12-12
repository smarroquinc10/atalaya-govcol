/*
  Piezas de dibujo de la figura (versión reducida de kit/react/draw.tsx de la habilidad «anatomy»).
  Sin estado ni efectos: sirven en el servidor y en el cliente.
*/
import type { Flat, LineTone, SolidPaths, Tone } from "./iso-kit";

interface SolidProps {
  paths: SolidPaths;
  tone?: Tone | "red";
  crease?: Tone | "none";
  halo?: boolean;
  lit?: boolean;
  flat?: boolean;
  className?: string;
  inner?: React.ReactNode;
}

export function Solid({ paths, tone = "hi", crease = "faint", halo = false, lit = false, flat = false, className, inner }: SolidProps) {
  return (
    <g className={className ? `iso-solid ${className}` : "iso-solid"} data-lit={lit ? "" : undefined}>
      {halo ? <path className="iso-halo" d={paths.fill} /> : null}
      <path className="iso-fill" d={paths.fill} />
      {flat ? null : paths.shades.map((d, shade) => (d ? <path key={shade} className="iso-shade" data-shade={shade} d={d} /> : null))}
      {flat ? null : <path className="iso-top" d={paths.top} />}
      {crease === "none" || !paths.crease ? null : <path className="iso-line iso-crease" data-tone={crease} d={paths.crease} />}
      {crease === "none" || !paths.bevel ? null : <path className="iso-line iso-bevel" data-tone={crease} d={paths.bevel} />}
      {inner}
      <path className="iso-line iso-edge" data-tone={tone} d={paths.outline} />
    </g>
  );
}

export function Line({ d, tone = "lo", free, className }: { d: string; tone?: LineTone | "ambar"; free?: boolean; className?: string }) {
  if (!d) return null;
  return <path className={className ? `iso-line ${className}` : "iso-line"} data-tone={tone} data-free={free ? "" : undefined} d={d} />;
}

const decima = (v: number) => Math.round(v * 10) / 10;

export function Dots({ points, size = 0.5, tone = "mid" }: { points: Flat[]; size?: number; tone?: Tone }) {
  return (
    <g className="iso-dots" data-tone={tone}>
      {points.map(([x, y], i) => (
        <circle key={i} cx={decima(x)} cy={decima(y)} r={size} />
      ))}
    </g>
  );
}

export function FaceText({ transform, children, size = 3, tone = "mid" }: { transform: string; children: React.ReactNode; size?: number; tone?: Tone }) {
  return (
    <text className="iso-face-text" data-tone={tone} transform={transform} fontSize={size}>
      {children}
    </text>
  );
}
