/*
  Sello «Para revisar»: el único significado del ámbar es que una persona debe actuar.
  Relleno #F2B704 con borde atencion-borde (#7A4F00) y glifo y texto en noche (7,84:1).
  El color nunca habla solo: lleva forma (cuadrado con glifo) y texto.
*/
export function SelloRevisar() {
  return (
    <span className="inline-flex min-h-6 items-center gap-1.5 rounded-sello border border-atencion-borde bg-marca-ambar px-2 text-meta font-semibold text-noche-2">
      <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true" focusable="false">
        <path d="M6 2.5v4.5" stroke="currentColor" strokeWidth="1.75" />
        <path d="M6 8.5v1.25" stroke="currentColor" strokeWidth="1.75" />
      </svg>
      Para revisar
    </span>
  );
}
