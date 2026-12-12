"""Genera anexos ficticios con reportlab; no descarga documentos."""

from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas

from atalaya.semilla import RADICADOS_DEMO


def main():
    carpeta = Path("web/public/demo/anexos")
    carpeta.mkdir(parents=True, exist_ok=True)
    for i, radicado in enumerate(RADICADOS_DEMO, 1):
        pdf = Canvas(str(carpeta / f"proceso-{i}.pdf"), pagesize=A4, invariant=1)
        pdf.setTitle("Documento ficticio de demostración")
        pdf.setFont("Helvetica-Bold", 15)
        pdf.drawString(45, 780, "DOCUMENTO FICTICIO DE DEMOSTRACIÓN")
        pdf.setFont("Helvetica", 12)
        for y, texto in [(740, f"Radicado ficticio: {radicado}"),
                         (710, f"Despacho Ficticio de Ejemplo {i}"),
                         (670, "Este documento ilustra un anexo del expediente de ejemplo."),
                         (645, "No corresponde a una actuación judicial real."),
                         (620, "No tiene valor procesal ni reemplaza una fuente oficial.")]:
            pdf.drawString(45, y, texto)
        pdf.showPage()
        pdf.save()


if __name__ == "__main__":
    main()
