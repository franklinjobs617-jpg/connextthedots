#!/usr/bin/env python3
"""Original exact-20 geometry and Italian vector PDF/preview exports.
No image tracing, stock art, external service, runtime or copied font binary.
"""
from pathlib import Path
import importlib.util, json, hashlib, math
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
import fitz

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('original', ROOT/'scripts/original-sheets/build.py')
original=importlib.util.module_from_spec(spec); spec.loader.exec_module(original)
original.FONT=14

DESIGNS=[
 dict(id='rocket-20',title='Razzo',points=[[105,62],[119,82],[129,105],[129,130],[129,155],[147,177],[150,198],[127,188],[121,208],[113,212],[105,218],[97,212],[89,208],[83,188],[60,198],[63,177],[81,155],[81,130],[81,105],[91,82]],details=[[[87,177],[123,177]]],eye=[105,120,10]),
 dict(id='fish-20',title='Pesce',points=[[43,142],[58,119],[76,106],[98,99],[116,101],[135,112],[151,126],[169,109],[166,131],[177,142],[166,153],[169,175],[151,158],[135,172],[116,183],[98,185],[76,178],[58,165],[48,153],[40,148]],details=[[[85,120],[89,141],[85,162]]],eye=[69,134,2]),
]

manifest=[]
for d in DESIGNS:
    assert len(d['points'])==20 and len(set(map(tuple,d['points'])))==20
    d['labels']=original.layout(d['points'], d['details'])
    d.update(count=20,locale='it',units='mm',labelFont='Helvetica',labelFontPt=14,connection='1..20 then 20 to 1',originality='Project-authored coordinate geometry; no tracing or third-party illustration.',usage='Personal and educational use; commercial use requires written permission.',physicalPrint='NOT TESTED',independentHumanSolve='NOT TESTED')
    folder=ROOT/'public/localized-printables/it'/d['id']/'v1';folder.mkdir(parents=True,exist_ok=True)
    (folder/'geometry.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
    (folder/'SOURCE.md').write_text(f'# {d["title"]} — 20 punti\n\nOriginal coordinate geometry authored for the approved December 2026 Italian task. Source: scripts/italian-sequences/build.py. Exactly 20 unique sequential dots; connect 1 through 20, then 20 to 1. Interior window/eye and fixed details are already drawn. Vector PDF labels use standard Helvetica at 14pt. Each preview is rendered from its own final PDF. No competitor art/text or font binary copied.\n\nPersonal and educational use under the existing site terms; commercial use requires written permission. Physical A4/Letter printing and independent complete human solve: NOT TESTED. Difficulty/age/time not rated.\n')
    item=dict(locale='it',id=d['id'],title=d['title'],count=20,segments=[],exports=[])
    for paper,(w,h) in [('A4',(210,297)),('Letter',(215.9,279.4))]:
        ox=(w-210)/2;oy=(h-279.4)/2
        def pt(p):return ((p[0]+ox)*mm,(h-p[1]-oy)*mm)
        for kind in ['Puzzle','Solution']:
            target=folder/f'{d["id"]}-it-{paper}-{kind}.pdf'
            c=canvas.Canvas(str(target),pagesize=(w*mm,h*mm),invariant=1,pageCompression=1)
            c.setTitle(f'{d["title"]} - 20 punti - {paper} - {kind}')
            c.setAuthor('ConnectTheDotsPrintable.online')
            c.setFont('Helvetica-Bold',22);c.drawString(18*mm,(h-23)*mm,f'{d["title"]} - 20 punti')
            c.setFont('Helvetica',11);c.drawString(18*mm,(h-31)*mm,f'{paper} | '+('SCHEDA' if kind=='Puzzle' else 'SOLUZIONE'))
            c.setFont('Helvetica',10)
            for i,t in enumerate(['Collega i numeri da 1 a 20, poi unisci 20 a 1.','I dettagli interni sono già disegnati. Confronta con la soluzione.']):c.drawString(18*mm,(h-39-i*5)*mm,t)
            c.setLineWidth(.5*mm)
            if kind=='Solution':
                for a,b in zip(d['points'],d['points'][1:]+d['points'][:1]):c.line(*pt(a),*pt(b))
            for line in d['details']:
                for a,b in zip(line,line[1:]):c.line(*pt(a),*pt(b))
            ex,ey,er=d['eye'];c.circle(*pt([ex,ey]),er*mm,stroke=1,fill=kind=='Solution' and d['id']=='fish-20')
            for label in d['labels']:
                c.circle(*pt(label['point']),.65*mm,stroke=0,fill=1)
                x,y,_,_=label['box'];c.setFont('Helvetica',14);c.drawString((x+ox)*mm,(h-y-oy)*mm-14*.718,str(label['number']))
            c.setLineWidth(.25*mm);c.line(18*mm,25*mm,68*mm,25*mm)
            c.setFont('Helvetica',8);c.drawString(18*mm,20*mm,'50 mm | Stampa al 100%, sul formato indicato.')
            c.drawString(18*mm,15*mm,'Uso personale e didattico. Uso commerciale solo con autorizzazione scritta.')
            c.drawString(18*mm,10*mm,'ConnectTheDotsPrintable.online | Stampa fisica e risoluzione umana: NON TESTATE.')
            c.save()
            with fitz.open(target) as pdf:
                pdf[0].get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(target.with_suffix('.png'))
            item['exports'].append(dict(paper=paper,kind=kind,pdf='/'+str(target.relative_to(ROOT/'public')),preview='/'+str(target.with_suffix('.png').relative_to(ROOT/'public')),sha256=hashlib.sha256(target.read_bytes()).hexdigest(),previewSha256=hashlib.sha256(target.with_suffix('.png').read_bytes()).hexdigest()))
    manifest.append(item)
(ROOT/'public/localized-printables/it/sequence-20-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'designs':len(manifest),'pdfs':sum(len(s['exports']) for s in manifest),'labelFontPt':14}))
