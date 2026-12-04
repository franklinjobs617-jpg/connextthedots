"""Authoring pipeline for two native-language, two-paper Christmas workbooks."""
import importlib.util
import json
import math
from pathlib import Path

import fitz
from PIL import Image
from designs import DESIGNS

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public/seasonal-printables/christmas-workbook"
OUTPUT.mkdir(parents=True, exist_ok=True)

spec = importlib.util.spec_from_file_location("segmented", ROOT/"scripts/adults-second-wave-20261107/frozen-adapter.py")
adapter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(adapter)
engine = adapter.u

PAPERS = {"A4": (210, 297), "Letter": (215.9, 279.4)}
LABELS = {
    "en": ("Christmas Dot-to-Dot", "Puzzle", "Answer", "dots",
           "Connect 1 through {count} in order, then join {count} to 1. Color the finished picture.",
           "Follow each range. C closes to its first point. O stays open. Lift your pencil between ranges.",
           "Print at Actual size (100%). The line below should measure 50 mm.",
           "Free for personal and classroom use.", "Ranges"),
    "es": ("Unir puntos de Navidad", "Actividad", "Solución", "puntos",
           "Une los puntos del 1 al {count} y vuelve al 1. Colorea el dibujo al terminar.",
           "Sigue cada tramo. C: vuelve al primer punto del tramo. O: detente en el último. Levanta el lápiz entre tramos.",
           "Imprime a tamaño real (100 %). La línea de abajo debe medir 50 mm.",
           "Gratis para uso personal y escolar.", "Tramos"),
}


def prepare(design):
    if "outline" in design:
        pts = engine.sample(design["outline"], design["count"])
        segments = [dict(points=pts, closed=True)]
    else:
        segments = [adapter.path("", anchors, closed, step) for anchors, closed, step in design["segments"]]
    points, edges = [], []
    ranges = []
    for segment in segments:
        run = segment["points"]
        start = len(points)+1
        points.extend(run)
        closed = segment["closed"]
        ranges.append((start, len(points), closed))
        edges.extend(zip(run,run[1:]+(run[:1] if closed else [])))
    details = [line for path in design["detail"] for line in zip(path,path[1:])]
    nearest = min(math.dist(a,b) for i,a in enumerate(points) for b in points[i+1:])
    assert nearest >= 3.3, (design["id"], nearest)
    labels = engine.layout(points, edges+details)
    return dict(id=design["id"], name=design["name"], count=len(points), points=points,
                labels=labels, edges=edges, details=details, ranges=ranges, minPointGapMm=round(nearest,4))


def render(sheet, lang, paper, target):
    w,h=PAPERS[paper]
    ox,oy=(w-210)/2,(h-279.4)/2
    mm=engine.MM
    collection,puzzle,answer,unit,one,segmented,scale,usage,range_heading=LABELS[lang]
    c=engine.canvas.Canvas(str(target),pagesize=(w*mm,h*mm),invariant=1,pageCompression=1)
    c.setTitle(f"{sheet['name'][lang]} – {paper}")
    c.setAuthor("ConnectTheDotsPrintable.online")
    def text(x,y,s,size,font="Helvetica"):
        assert engine.stringWidth(s,font,size)/mm < 201-x, (sheet["id"],lang,s)
        c.setFont(font,size)
        c.drawString((x+ox)*mm,(h-y-oy)*mm,s)
    def line(a,b):
        c.line((a[0]+ox)*mm,(h-a[1]-oy)*mm,(b[0]+ox)*mm,(h-b[1]-oy)*mm)
    for solved in (False,True):
        c.setFillColorRGB(.13,.28,.23)
        text(14,10,collection,9,"Helvetica-Bold")
        c.setFillColorRGB(.08,.12,.10)
        text(14,21,sheet["name"][lang],22,"Times-Bold")
        text(14,29,f"{answer if solved else puzzle}  |  {sheet['count']} {unit}  |  {'US Letter' if paper=='Letter' else paper}",10)
        if len(sheet["ranges"])>1:
            text(14,36,segmented,8.4)
            ranges=[f"{a}–{b} {'C' if closed else 'O'}" for a,b,closed in sheet["ranges"]]
            for i in range(0,len(ranges),7):
                text(14,42+i//7*5, f"{range_heading}: "+", ".join(ranges[i:i+7]),8)
        else:
            text(14,37,one.format(count=sheet["count"]),10)
        c.setLineWidth(.3*mm)
        c.setStrokeColorRGB(.12,.19,.16)
        for a,b in sheet["details"]:
            line(a,b)
        if solved:
            for a,b in sheet["edges"]:
                line(a,b)
        for label in sheet["labels"]:
            x,y=label["point"]
            c.circle((x+ox)*mm,(h-y-oy)*mm,engine.R*mm,fill=1,stroke=0)
            box=label["box"]
            text(box[0],box[1]+.718*engine.FONT/mm,str(label["number"]),engine.FONT)
        text(14,244,scale,8)
        line([14,250],[64,250])
        line([14,248],[14,252])
        line([64,248],[64,252])
        text(14,262,usage,8)
        text(14,268,"ConnectTheDotsPrintable.online",8)
        c.showPage()
    c.save()
    with fitz.open(target) as pdf:
        pdf.xref_set_key(pdf.pdf_catalog(), "Lang", f"({lang})")
        payload = pdf.tobytes(garbage=4, deflate=True, no_new_id=True)
    target.write_bytes(payload)


def main():
    sheets=[]
    for design in DESIGNS:
        print("Preparing",design["id"],flush=True)
        sheets.append(prepare(design))
    (Path(__file__).parent/"geometry.json").write_text(json.dumps(sheets,ensure_ascii=False,separators=(",",":"))+"\n")
    for lang in LABELS:
        for paper in PAPERS:
            folder=OUTPUT/lang
            folder.mkdir(parents=True,exist_ok=True)
            sources=[]
            for sheet in sheets:
                src=folder/f"{sheet['id']}-{paper}.pdf"
                render(sheet,lang,paper,src)
                doc=fitz.open(src)
                sources.append(doc)
                if paper=="A4":
                    for index,kind in enumerate(("puzzle","answer")):
                        pix=doc[index].get_pixmap(matrix=fitz.Matrix(1.15,1.15),alpha=False)
                        image=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
                        image.save(folder/f"{sheet['id']}-{kind}.webp",quality=86,method=6)
            pack=fitz.open()
            for index in (0,1):
                for doc in sources:
                    pack.insert_pdf(doc,from_page=index,to_page=index)
            pack.set_metadata({"title":LABELS[lang][0],"author":"ConnectTheDotsPrintable.online"})
            pack.xref_set_key(pack.pdf_catalog(),"Lang",f"({lang})")
            pack.save(folder/f"workbook-{paper}.pdf",garbage=4,deflate=True)
            pack.close()
            for doc in sources:
                doc.close()
    manifest=[dict(id=s["id"], name=s["name"], count=s["count"], segments=len(s["ranges"])) for s in sheets]
    (OUTPUT/"workbook.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    print(manifest)


if __name__ == "__main__":
    main()
