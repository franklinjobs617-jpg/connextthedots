"""Build original bilingual tree sheets and print previews from the game geometry."""
import json
import math
from pathlib import Path

import fitz
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, letter
from reportlab.lib.colors import HexColor, white, black
from reportlab.pdfbase.pdfmetrics import stringWidth

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/advent-printables"
OUT.mkdir(exist_ok=True)
ART = json.loads((ROOT / "lib/advent/ornaments.json").read_text())
ROWS = [6, 5, 4, 3, 3, 2, 1]


def motif(c, points, x, y, size, answer, font):
    xy = [(x + (a - 50) * size / 100, y + (50 - b) * size / 100) for a, b in points]
    if answer:
        p = c.beginPath()
        p.moveTo(*xy[0])
        for pt in xy[1:]:
            p.lineTo(*pt)
        p.close()
        c.setStrokeColor(HexColor("#42554c"))
        c.setLineWidth(0.85)
        c.drawPath(p)
    c.setFont("Helvetica", font)
    c.setFillColor(black)
    boxes = []
    for idx, (px, py) in enumerate(xy, 1):
        label = str(idx)
        w = stringWidth(label, "Helvetica", font)
        choices = []
        for radius in (font * .76, font * 1.2, font * 1.7):
            for deg in range(0, 360, 30):
                angle = math.radians(deg)
                tx, ty = px + radius * math.cos(angle), py + radius * math.sin(angle)
                box = (tx-w/2-.6, ty-font*.42-.5, tx+w/2+.6, ty+font*.45+.5)
                overlaps = sum(not (box[2]<a or box[0]>d or box[3]<b or box[1]>e) for a,b,d,e in boxes)
                hits = sum(box[0]-1.3 < a < box[2]+1.3 and box[1]-1.3 < b < box[3]+1.3 for a,b in xy)
                choices.append((1000*(hits+overlaps)+radius-.012*math.hypot(tx-x,ty-y),tx,ty,box))
        _, tx, ty, box = min(choices)
        boxes.append(box)
        c.circle(px,py,1.1 if size<100 else 2,stroke=0,fill=1)
        c.drawCentredString(tx,ty-font*.36,label)


def sheet(lang, paper, answer):
    es = lang == "es"
    w,h = A4 if paper=="A4" else letter
    title = "Árbol de Adviento" if es else "The Advent tree"
    kind = ("Solución" if es else "Answer key") if answer else ("Actividad" if es else "Puzzle")
    dest = OUT / f"tree-{lang}-{paper}-{'answer' if answer else 'puzzle'}.pdf"
    c = canvas.Canvas(str(dest),pagesize=(w,h),invariant=1)
    c.setTitle(f"{title} | {kind} | {paper}")

    def frame(page, sub):
        c.setFillColor(black)
        c.setFont("Helvetica-Bold",23)
        c.drawString(32,h-45,title)
        c.setFont("Helvetica",10)
        c.drawString(33,h-64,sub)
        c.setFont("Helvetica",8)
        c.drawString(32,23,"ConnectTheDotsPrintable.online   |   "+("Uso personal y escolar" if es else "Personal and classroom use"))
        c.drawRightString(w-32,23,f"{kind}  /  {paper}  /  {page} de 5" if es else f"{kind}  /  {paper}  /  {page} of 5")

    frame(1,"1-24 de diciembre. Empieza en el 1 de cada adorno y vuelve al 1 para cerrarlo." if es else "December 1-24. Start at 1 on each ornament and join its last dot back to 1.")
    c.drawString(33,h-80,"El número del recuadro indica el día. Las páginas 2-5 amplían los adornos." if es else "The boxed number is the day. Pages 2-5 show the same ornaments at a larger size.")
    bottom, top = 133,h-152
    step = (top-bottom)/6
    spacing = (w-72)/6
    # Pine silhouette surrounds the seven rows, leaving the dot fields clear.
    mid = w/2
    p=c.beginPath()
    outline=[(mid,top+47),(mid+spacing*1.53,top-step*1.35),(mid+spacing*1.20,top-step*1.35),
             (mid+spacing*2.13,top-step*3.5),(mid+spacing*1.84,top-step*3.5),
             (w-17,bottom-39),(mid+18,bottom-39),(mid+18,bottom-65),
             (mid-18,bottom-65),(mid-18,bottom-39),(17,bottom-39),
             (mid-spacing*1.84,top-step*3.5),(mid-spacing*2.13,top-step*3.5),
             (mid-spacing*1.20,top-step*1.35),(mid-spacing*1.53,top-step*1.35)]
    p.moveTo(*outline[0])
    for pt in outline[1:]: p.lineTo(*pt)
    p.close()
    c.setStrokeColor(HexColor("#9ca9a3"));c.setLineWidth(1);c.drawPath(p)
    day=0
    for row,count in enumerate(ROWS):
        for col in range(count):
            x,y=mid+(col-(count-1)/2)*spacing,bottom+row*step
            motif(c,ART[day]["points"],x,y,min(step*.79,spacing*.77),answer,7.5)
            day+=1
            c.setFillColor(white);c.setStrokeColor(black);c.roundRect(x-9,y-step*.49,18,10,3,fill=1)
            c.setFillColor(black);c.setFont("Helvetica-Bold",7);c.drawCentredString(x,y-step*.49+2.1,str(day))
    c.showPage()
    for group in range(4):
        frame(group+2,"Une los puntos en orden y cierra cada adorno volviendo al 1." if es else "Connect the dots in order. Finish each ornament by joining the last dot to 1.")
        for n in range(6):
            d=group*6+n
            x=32+(n%2)*(w-64)/2
            y=h-94-(n//2)*(h-151)/3
            c.setFont("Helvetica-Bold",13);c.setFillColor(black)
            c.drawString(x+8,y,("Día " if es else "Day ")+str(d+1)+(f'  ·  {ART[d][lang]}' if answer else ""))
            motif(c,ART[d]["points"],x+(w-64)/4,y-(h-151)/6,min((w-78)/2,(h-160)/3)*.85,answer,11)
        c.showPage()
    c.save()
    if paper=="A4":
        with fitz.open(dest) as doc:
            doc[0].get_pixmap(matrix=fitz.Matrix(1.3,1.3)).save(str(dest.with_suffix(".png")))


def localize_tree():
    # Replace the five original English text blocks; retain original vector art and dot labels.
    src=ROOT/"public/printables/christmas-tree-40/v1"
    for paper in ("A4","Letter"):
        for kind in ("Puzzle","Solution"):
            name=f"christmas-tree-40-{paper}-{kind}"
            with fitz.open(src/(name+".pdf")) as doc:
                p=doc[0]
                blocks=[b for b in p.get_text("blocks") if len(b[4].strip())>16 and not b[4].strip().isdigit()]
                translated=["Árbol de Navidad y regalos",f"{'Actividad' if kind=='Puzzle' else 'Solución'} · 40 puntos numerados · {'A4' if paper=='A4' else 'Carta'}","Une los puntos del 1 al 40 y vuelve al 1 para cerrar el dibujo.","Línea de control de 50 mm · Imprime al 100 %","ConnectTheDotsPrintable.online · Uso personal y escolar"]
                assert len(blocks)==5, blocks
                for b in blocks: p.add_redact_annot(fitz.Rect(b[:4]))
                p.apply_redactions(images=0,graphics=0)
                for b,txt,size in zip(blocks,translated,[17,10,9,8,8]):
                    p.insert_text((b[0],b[3]-2),txt,fontsize=size,fontname="hebo" if size==17 else "helv")
                dest=OUT/(f"christmas-tree-40-es-{paper}-{kind}.pdf")
                doc.set_metadata({"title":translated[0]+" | "+translated[1]})
                doc.save(dest,garbage=4,deflate=True)
                if paper=="A4":
                    with fitz.open(dest) as final:
                        final[0].get_pixmap(matrix=fitz.Matrix(1.3,1.3)).save(str(dest.with_suffix(".png")))


    with fitz.open() as pack:
        for kind in ("Puzzle","Solution"):
            with fitz.open(OUT/f"christmas-tree-40-es-A4-{kind}.pdf") as src_pdf:
                pack.insert_pdf(src_pdf)
        pack.save(OUT/"christmas-tree-40-es-A4-pack.pdf",garbage=4,deflate=True)


if __name__=="__main__":
    for language in ("en","es"):
        for format_name in ("A4","Letter"):
            for solved in (False,True): sheet(language,format_name,solved)
    localize_tree()
