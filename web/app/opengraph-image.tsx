import { ImageResponse } from "next/og";

export const alt = "Atalaya GovCol. Una sola bandeja. Prototipo con datos ficticios.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: "#1B2A49", color: "#F7F5EF", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", fontSize: 28 }}>Propuesta para el reto de la Rama Judicial</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700 }}>Atalaya GovCol</div>
        <div style={{ display: "flex", fontSize: 38 }}>Seis fuentes judiciales, una sola bandeja</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #A8B6CA", paddingTop: 26, fontSize: 25 }}>
        <span>Prototipo con datos ficticios</span>
        <span>atalayagovcol.tech</span>
      </div>
    </div>,
    size,
  );
}
