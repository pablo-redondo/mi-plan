# One-off export script: builds a PDF summary of the nutrition plan
# (macro targets + every shift's meals and variant options) to hand to a
# nutritionist for review. Reads src/data/plan.json. Not part of the app build.
import json
import os
import re

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
)

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN_PATH = os.path.join(HERE, "..", "src", "data", "plan.json")
OUT_PATH = os.path.join(HERE, "..", "plan_nutricion_pablo.pdf")

with open(PLAN_PATH, "r", encoding="utf-8") as f:
    data = json.load(f)

SHIFT_LABELS = {"t": "Tarde (15-23h)", "m": "Mañana (07-15h)", "n": "Noche (23-07h)", "l": "Días libres"}

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="DocTitle", fontSize=20, leading=24, spaceAfter=4, fontName="Helvetica-Bold"))
styles.add(ParagraphStyle(name="SubTitle", fontSize=11, textColor=colors.HexColor("#555555"), spaceAfter=16))
styles.add(ParagraphStyle(name="ShiftHeading", fontSize=15, leading=18, spaceBefore=18, spaceAfter=6, fontName="Helvetica-Bold", textColor=colors.HexColor("#1a1a1a")))
styles.add(ParagraphStyle(name="ShiftAlert", fontSize=9.5, leading=13, spaceAfter=10, textColor=colors.HexColor("#444444"), backColor=colors.HexColor("#f2f2f2"), borderPadding=6))
styles.add(ParagraphStyle(name="MealHeading", fontSize=12, leading=15, spaceBefore=12, spaceAfter=4, fontName="Helvetica-Bold"))
styles.add(ParagraphStyle(name="MealTime", fontSize=9, textColor=colors.HexColor("#888888"), spaceAfter=4))
styles.add(ParagraphStyle(name="VariantTitle", fontSize=10.5, leading=13, fontName="Helvetica-Bold", spaceBefore=6))
styles.add(ParagraphStyle(name="VariantDesc", fontSize=9.5, leading=13, textColor=colors.HexColor("#333333"), spaceAfter=2))
styles.add(ParagraphStyle(name="VariantMacros", fontSize=9, leading=12, textColor=colors.HexColor("#666666"), spaceAfter=2))
styles.add(ParagraphStyle(name="VariantTip", fontSize=9, leading=12, textColor=colors.HexColor("#777777"), fontName="Helvetica-Oblique"))
styles.add(ParagraphStyle(name="FreeBlockTitle", fontSize=10.5, leading=13, fontName="Helvetica-Bold", spaceBefore=8))
styles.add(ParagraphStyle(name="FreeBlockRow", fontSize=9.5, leading=13, textColor=colors.HexColor("#333333")))

story = []

# --- Header ---
story.append(Paragraph("Plan de Nutrición - Pablo", styles["DocTitle"]))
story.append(Paragraph(data["header"]["sub"] + " &middot; " + data["header"]["badge"], styles["SubTitle"]))

# --- Macro targets table ---
story.append(Paragraph("Macros objetivo diarios", styles["ShiftHeading"]))
macro_rows = [["Métrica", "Valor", "Detalle"]]
for m in data["macros"]:
    macro_rows.append([m["label"], m["val"], m["unit"]])
t = Table(macro_rows, colWidths=[45 * mm, 35 * mm, 70 * mm])
t.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a1a1a")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ("FONTSIZE", (0, 0), (-1, -1), 9.5),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cccccc")),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f7f7")]),
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(t)
story.append(Spacer(1, 6))

for shift_key in ["t", "m", "n", "l"]:
    shift = data["shifts"][shift_key]
    story.append(PageBreak())
    story.append(Paragraph(f"Turno: {SHIFT_LABELS[shift_key]}", styles["ShiftHeading"]))
    story.append(Paragraph(shift["alertText"], styles["ShiftAlert"]))

    for block in shift.get("freeBlocks", []):
        story.append(Paragraph(f"{block['tag']} &mdash; {block['title']}", styles["FreeBlockTitle"]))
        for row in block["rows"]:
            # normalize <strong ...> (with attrs) -> <b>, drop everything else
            text = re.sub(r"<strong[^>]*>", "<b>", row["html"])
            text = text.replace("</strong>", "</b>")
            story.append(Paragraph("&bull; " + text, styles["FreeBlockRow"]))

    for meal in shift["meals"]:
        block = [
            Paragraph(meal["name"], styles["MealHeading"]),
            Paragraph(meal["time"], styles["MealTime"]),
        ]
        for i, v in enumerate(meal["variants"]):
            block.append(Paragraph(f"Opción {i+1}: {v['title']}", styles["VariantTitle"]))
            block.append(Paragraph(v["desc"], styles["VariantDesc"]))
            mac = v["macros"]
            block.append(Paragraph(
                f"Proteína: {mac['prot']} &middot; Carbohidratos: {mac['carbs']} &middot; Grasas: {mac['fat']} &middot; Calorías: {mac['kcal']} kcal",
                styles["VariantMacros"],
            ))
            if v.get("supl"):
                block.append(Paragraph("Suplemento: " + v["supl"], styles["VariantTip"]))
            if v.get("tip"):
                block.append(Paragraph("Nota: " + v["tip"], styles["VariantTip"]))
        story.append(KeepTogether(block))

doc = SimpleDocTemplate(
    OUT_PATH, pagesize=A4,
    topMargin=18 * mm, bottomMargin=18 * mm, leftMargin=18 * mm, rightMargin=18 * mm,
    title="Plan de Nutrición - Pablo",
)
doc.build(story)
print("Written:", OUT_PATH)
