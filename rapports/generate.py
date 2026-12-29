"""Génère les rapports PDF à partir des fichiers Markdown de sources/.

Usage :
    pip install reportlab
    python rapports/generate.py             # tous les rapports
    python rapports/generate.py week-14     # un seul
"""

import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    NextPageTemplate,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent
SOURCES = ROOT / "sources"
MEMBERS = "Anass Oukara  ·  Nino Kircher  ·  Lilian Schou  ·  Mattéo Plancher"

MAIN = HexColor("#3d5aff")
INK = HexColor("#111827")
MUTED = HexColor("#4b5563")
RULE = HexColor("#e5e7eb")
ZEBRA = HexColor("#f5f7ff")
TODO = "#c2410c"

PAGE_W, PAGE_H = A4
MARGIN = 20 * mm
BANNER_H = 42 * mm

BODY = ParagraphStyle("body", fontName="Helvetica", fontSize=10.5, leading=15.5, textColor=INK, spaceAfter=4)
H2 = ParagraphStyle("h2", parent=BODY, fontName="Helvetica-Bold", fontSize=14, leading=18, textColor=MAIN, spaceBefore=14, spaceAfter=6, keepWithNext=1)
H3 = ParagraphStyle("h3", parent=BODY, fontName="Helvetica-Bold", fontSize=11, spaceBefore=6, keepWithNext=1)
BULLETS = [
    ParagraphStyle("b1", parent=BODY, leftIndent=14, bulletIndent=3),
    ParagraphStyle("b2", parent=BODY, leftIndent=30, bulletIndent=19, textColor=MUTED),
]

CELL = ParagraphStyle("cell", parent=BODY, fontSize=8.5, leading=11.5, spaceAfter=0)
CELL_HEAD = ParagraphStyle("cellhead", parent=CELL, fontName="Helvetica-Bold", textColor=white)
COLUMNS = [0.28, 0.12, 0.16, 0.21, 0.23]  # largeurs du tableau de traçabilité


def inline(text: str) -> str:
    # Espaces insécables : évite de couper « mot » ou un deux-points en fin de ligne
    text = re.sub(r"(?<=«) | (?=[»:;!?])", "\u00a0", escape(text))
    text = re.sub(r"`(.+?)`", r'<font name="Courier">\1</font>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


def table(lines: list[str]) -> Table:
    rows = [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in lines]
    head, body = rows[0], rows[2:]  # rows[1] est la ligne « --- »
    for row in body:
        if len(row) != len(head):
            raise ValueError(f"Ligne de tableau avec {len(row)} colonnes au lieu de {len(head)} : {row}")

    def cell(text: str) -> Paragraph:
        text = re.sub(r"(À (?:compléter|confirmer))", rf'<font color="{TODO}"><b>\1</b></font>', inline(text))
        return Paragraph(text, CELL)

    width = PAGE_W - 2 * MARGIN
    shares = COLUMNS if len(head) == len(COLUMNS) else [1 / len(head)] * len(head)
    return Table(
        [[Paragraph(inline(text), CELL_HEAD) for text in head], *[[cell(text) for text in row] for row in body]],
        colWidths=[width * share for share in shares],
        repeatRows=1,
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), MAIN),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, ZEBRA]),
            ("LINEBELOW", (0, 0), (-1, -1), 0.5, RULE),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]),
    )


def parse(source: str) -> tuple[str, list]:
    title, story, section = "", [], 0
    rows = []
    for line in [*source.splitlines(), ""]:
        if line.startswith("|"):
            rows.append(line)
            continue
        if rows:
            story.append(table(rows))
            rows = []
        if not line.strip():
            continue
        if line.startswith("# "):
            title = line[2:].strip()
        elif line.startswith("## "):
            section += 1
            story.append(Paragraph(f"{section}. {inline(line[3:])}", H2))
        elif line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), H3))
        elif match := re.match(r"( *)- (.+)", line):
            level = 1 if match[1] else 0
            story.append(Paragraph(inline(match[2]), BULLETS[level], bulletText="–" if level else "•"))
        else:
            story.append(Paragraph(inline(line.strip()), BODY))
    if not title:
        raise ValueError("Titre manquant : la première ligne doit être « # Semaine N »")
    return title, story


def build(path: Path) -> Path:
    title, story = parse(path.read_text(encoding="utf-8"))
    output = ROOT / f"report-{path.stem}.pdf"

    def footer(canvas, doc):
        canvas.setStrokeColor(RULE)
        canvas.line(MARGIN, 15 * mm, PAGE_W - MARGIN, 15 * mm)
        canvas.setFont("Helvetica", 8.5)
        canvas.setFillColor(MUTED)
        canvas.drawString(MARGIN, 10 * mm, f"Manganitor  ·  SAÉ 5.01  ·  {title}")
        canvas.drawRightString(PAGE_W - MARGIN, 10 * mm, f"Page {doc.page}")

    def first_page(canvas, doc):
        canvas.setFillColor(MAIN)
        canvas.rect(0, PAGE_H - BANNER_H, PAGE_W, BANNER_H, stroke=0, fill=1)
        canvas.setFillColor(white)
        canvas.setFont("Helvetica", 10)
        canvas.drawString(MARGIN, PAGE_H - 13 * mm, "MANGANITOR  ·  SAÉ 5.01")
        canvas.setFont("Helvetica-Bold", 21)
        canvas.drawString(MARGIN, PAGE_H - 24 * mm, f"Rapport d'avancement – {title}")
        canvas.setFont("Helvetica", 10)
        canvas.drawString(MARGIN, PAGE_H - 34 * mm, MEMBERS)
        footer(canvas, doc)

    def frame(top: float) -> Frame:
        bottom = 20 * mm
        return Frame(MARGIN, bottom, PAGE_W - 2 * MARGIN, PAGE_H - top - bottom, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)

    doc = BaseDocTemplate(
        str(output),
        pagesize=A4,
        title=f"Rapport d'avancement – {title}",
        author="Groupe Manganitor",
        invariant=1,  # même contenu = même fichier, pour garder un Git propre
    )
    doc.addPageTemplates([
        PageTemplate("first", [frame(BANNER_H + 4 * mm)], onPage=first_page),
        PageTemplate("later", [frame(MARGIN)], onPage=footer),
    ])
    doc.build([NextPageTemplate("later"), Spacer(1, 1), *story])
    return output


if __name__ == "__main__":
    names = sys.argv[1:]
    paths = [SOURCES / f"{name}.md" for name in names] if names else sorted(SOURCES.glob("*.md"))
    for source_path in paths:
        missing = len(re.findall(r"À (?:compléter|confirmer)", source_path.read_text(encoding="utf-8")))
        note = f"  ({missing} cases à compléter)" if missing else ""
        print(f"{build(source_path).relative_to(ROOT.parent)}{note}")
