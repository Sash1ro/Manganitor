import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib.colors import black, grey
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    PageTemplate,
    Paragraph,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent
SOURCES = ROOT / "sources"
MEMBERS = "Anass Oukara, Nino Kircher, Lilian Schou, Mattéo Plancher"

TODO = "#c2410c"

PAGE_W, PAGE_H = A4
MARGIN = 20 * mm

BODY = ParagraphStyle("body", fontName="Helvetica", fontSize=11, leading=15, spaceAfter=3)
H1 = ParagraphStyle("h1", parent=BODY, fontName="Helvetica-Bold", fontSize=16, leading=20)
H2 = ParagraphStyle("h2", parent=BODY, fontName="Helvetica-Bold", fontSize=13, leading=17, spaceBefore=12, spaceAfter=4, keepWithNext=1)
H3 = ParagraphStyle("h3", parent=BODY, fontName="Helvetica-Bold", spaceBefore=6, keepWithNext=1)
BULLETS = [
    ParagraphStyle("b1", parent=BODY, leftIndent=14, bulletIndent=3),
    ParagraphStyle("b2", parent=BODY, leftIndent=30, bulletIndent=19),
]

CELL = ParagraphStyle("cell", parent=BODY, fontSize=9.5, leading=12, spaceAfter=0)
CELL_HEAD = ParagraphStyle("cellhead", parent=CELL, fontName="Helvetica-Bold")
COLUMNS = [0.42, 0.16, 0.42]


def inline(text: str) -> str:
    text = re.sub(r"(?<=«) | (?=[»:;!?])", "\u00a0", escape(text))
    text = re.sub(r"`(.+?)`", r'<font name="Courier">\1</font>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)
    return re.sub(r"(À (?:compléter|confirmer))", rf'<font color="{TODO}"><b>\1</b></font>', text)


def table(lines: list[str]) -> Table:
    rows = [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in lines]
    head, body = rows[0], rows[2:]
    for row in body:
        if len(row) != len(head):
            raise ValueError(f"Ligne de tableau avec {len(row)} colonnes au lieu de {len(head)} : {row}")

    width = PAGE_W - 2 * MARGIN
    shares = COLUMNS if len(head) == len(COLUMNS) else [1 / len(head)] * len(head)
    return Table(
        [[Paragraph(inline(text), CELL_HEAD) for text in head], *[[Paragraph(inline(text), CELL) for text in row] for row in body]],
        colWidths=[width * share for share in shares],
        repeatRows=1,
        style=TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.5, grey),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]),
    )


def parse(source: str) -> tuple[str, list]:
    title, story = "", []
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
            story.append(Paragraph(inline(line[3:]), H2))
        elif line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), H3))
        elif match := re.match(r"( *)- (.+)", line):
            level = 1 if match[1] else 0
            story.append(Paragraph(inline(match[2]), BULLETS[level], bulletText="-" if level else "•"))
        else:
            story.append(Paragraph(inline(line.strip()), BODY))
    if not title:
        raise ValueError("Titre manquant : la première ligne doit être « # Semaine N »")
    return title, story


def build(path: Path) -> Path:
    title, story = parse(path.read_text(encoding="utf-8"))
    output = ROOT / f"report-{path.stem}.pdf"

    heading = f"Rapport d'avancement - {title}"

    def footer(canvas, doc):
        canvas.setFont("Helvetica", 9)
        canvas.setFillColor(black)
        canvas.drawCentredString(PAGE_W / 2, 10 * mm, str(doc.page))

    frame = Frame(MARGIN, MARGIN, PAGE_W - 2 * MARGIN, PAGE_H - 2 * MARGIN, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc = BaseDocTemplate(
        str(output),
        pagesize=A4,
        title=heading,
        author="Groupe Manganitor",
        invariant=1,
    )
    doc.addPageTemplates(PageTemplate("page", [frame], onPage=footer))
    doc.build([Paragraph(heading, H1), Paragraph(f"Manganitor, SAÉ 5.01<br/>{MEMBERS}", BODY), *story])
    return output


if __name__ == "__main__":
    names = sys.argv[1:]
    paths = [SOURCES / f"{name}.md" for name in names] if names else sorted(SOURCES.glob("*.md"))
    for source_path in paths:
        missing = len(re.findall(r"À (?:compléter|confirmer)", source_path.read_text(encoding="utf-8")))
        note = f"  ({missing} réponses à compléter)" if missing else ""
        print(f"{build(source_path).relative_to(ROOT.parent)}{note}")
