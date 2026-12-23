"""Regenerate the fictional PDFs, page previews and TypeScript catalog.

Optional maintenance tool: Python 3, reportlab and Poppler (pdftoppm).
The generated assets are committed; Angular/Vercel do not need Python.
"""
from pathlib import Path
import json
import argparse
import subprocess
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public/demos/gestion-taller/assets/normativas'
MODEL = ROOT / 'src/app/demos/gestion-taller/models/demo-regulations-data.ts'
DATA = json.loads((ROOT / 'scripts/demo-normativas-data.json').read_text(encoding='utf-8'))
NAVY = colors.HexColor('#003366')
INK = colors.HexColor('#1e2328')
MUTED = colors.HexColor('#526375')
LINE = colors.HexColor('#dce2e7')
PALE = colors.HexColor('#edf1f4')
W, H = A4
MARGIN = 48
BODY_WIDTH = W - 2*MARGIN

def text(c, value, x, top, width, font='Helvetica', size=12, color=INK, leading=None):
    style = ParagraphStyle('p', fontName=font, fontSize=size, leading=leading or size*1.46, textColor=color)
    p = Paragraph(escape(value), style)
    _, height = p.wrap(width, H)
    p.drawOn(c, x, top-height)
    return top-height

def make_document(doc, assets=ASSETS):
    folder = assets / doc['id']
    folder.mkdir(parents=True, exist_ok=True)
    file = folder / doc['pdfNombre']
    c = Canvas(str(file), pagesize=A4, pageCompression=1, invariant=1)
    c.setTitle(doc['titulo'] + ' - Demostración')
    c.setAuthor('FiveM Gestión Taller - Portfolio')
    c.setSubject('Documento ficticio para la demostración del visor')
    total = len(doc['paginas'])
    for number, page in enumerate(doc['paginas'], start=1):
        c.setFillColor(NAVY)
        c.rect(0, H-125, W, 125, fill=1, stroke=0)
        text(c, 'FIVEM GESTIÓN TALLER  /  DEMO', MARGIN, H-30, BODY_WIDTH, 'Helvetica-Bold', 10, colors.white)
        text(c, doc['titulo'], MARGIN, H-54, BODY_WIDTH, 'Helvetica-Bold', 28, colors.white, 32)
        text(c, 'Documento ficticio · Sin validez en ningún servidor', MARGIN, H-96, BODY_WIDTH, 'Helvetica', 10, colors.HexColor('#dce8f3'))
        y = H-157
        y = text(c, page['titulo'], MARGIN, y, BODY_WIDTH, 'Helvetica-Bold', 22, NAVY, 26)-13
        y = text(c, page['introduccion'], MARGIN, y, BODY_WIDTH, 'Helvetica', 12, MUTED, 18)-25
        for seq, part in enumerate(page['apartados'], start=1):
            c.setFillColor(PALE)
            c.roundRect(MARGIN, y-29, 34, 29, 6, fill=1, stroke=0)
            c.setFillColor(NAVY)
            c.setFont('Helvetica-Bold', 12)
            c.drawCentredString(MARGIN+17, y-19, f'{number}.{seq}')
            x=MARGIN+49
            y2 = text(c, part['titulo'], x, y-2, BODY_WIDTH-49, 'Helvetica-Bold', 13, INK, 17)
            y3 = text(c, part['texto'], x, y2-7, BODY_WIDTH-49, 'Helvetica', 11.5, INK, 17)
            y = min(y-29, y3)-25
            assert y > 100, f'Contenido fuera de página: {doc["id"]} {number}'
            if seq < len(page['apartados']):
                c.setStrokeColor(LINE)
                c.line(x, y+9, W-MARGIN, y+9)
                y -= 3
        c.setStrokeColor(LINE)
        c.line(MARGIN, 70, W-MARGIN, 70)
        text(c, 'PORTAFOLIO · DOCUMENTO DE EJEMPLO', MARGIN, 54, BODY_WIDTH-80, 'Helvetica-Bold', 8, MUTED)
        c.setFillColor(MUTED)
        c.setFont('Helvetica', 9)
        c.drawRightString(W-MARGIN, 43, f'Página {number} / {total}')
        c.showPage()
    c.save()
    for old in folder.glob('pagina-*.png'): old.unlink()
    subprocess.run(['pdftoppm', '-r', '120', '-png', str(file), str(folder/'pagina')], check=True)
    for i, p in enumerate(sorted(folder.glob('pagina-*.png'), key=lambda p:int(p.stem.split('-')[-1])), 1):
        target = folder/f'pagina-{i:02}.png'
        if p != target: p.rename(target)
    assert len(list(folder.glob('pagina-*.png'))) == total

def main():
    parser = argparse.ArgumentParser(description="Generate static demo document assets")
    parser.add_argument("--manual", action="store_true", help="Generate the Manual LSC instead of the two regulations")
    args = parser.parse_args()
    if args.manual:
        doc = json.loads((ROOT / "scripts/demo-manual-data.json").read_text(encoding="utf-8"))
        make_document(doc, ROOT / "public/demos/gestion-taller/assets")
        target = ROOT / "src/app/demos/gestion-taller/models/demo-manual-data.ts"
        target.write_text(
            "// Generado por scripts/generate-demo-normativas.py --manual. Edita el JSON de origen.\nexport const MANUAL_DATA = "
            + json.dumps(doc, ensure_ascii=False, indent=2) + " as const;\n",
            encoding="utf-8",
        )
        print("Manual y previsualizaciones generados:", len(doc["paginas"]), "páginas")
    else:
        for doc in DATA:
            make_document(doc)
        MODEL.write_text('// Generado por scripts/generate-demo-normativas.py. Edita el JSON de origen.\nexport const REGULATION_DATA = '+json.dumps(DATA,ensure_ascii=False,indent=2)+' as const;\n',encoding='utf-8')
        print('Documentos y previsualizaciones generados:', sum(len(d['paginas']) for d in DATA), 'páginas')

if __name__ == "__main__":
    main()
