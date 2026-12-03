"""Original side view of a gift-laden sleigh. Geometry is in millimetres."""
import json
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
renderer = runpy.run_path(str(ROOT / "scripts/original-sheets/build.py"))
outline = [
    [28,119],[33,114],[38,116],[43,130],[48,136],
    [48,111],[44,111],[44,103],[51,103],[48,98],[48,92],[54,93],[61,101],
    [67,92],[74,92],[72,99],[68,103],[81,103],[81,111],[77,111],
    [77,126],[85,126],[85,94],[81,94],[81,85],[94,85],[89,79],[88,71],
    [96,73],[104,83],[110,73],[119,70],[119,77],[112,85],
    [129,85],[129,94],[125,94],[125,132],[134,129],[138,119],[143,105],
    [153,97],[163,98],[171,106],[170,116],[164,119],[159,114],[160,108],
    [154,109],[151,116],[151,137],[155,151],[151,164],[140,174],
    [135,177],[132,188],[152,187],[166,182],[174,171],[180,173],
    [178,183],[169,192],[154,198],[135,199],[43,199],[29,195],[24,190],
    [27,185],[43,189],[53,189],[49,175],[39,169],[35,153],[33,136]
]
# Negative spaces and ribbons are printed as guides on both sheets.
details = [
    [[57,177],[121,177],[118,189],[62,189],[57,177]],
    [[44,144],[60,154],[82,158],[118,157],[138,149]],
    [[48,111],[77,111]],[[59,111],[59,135]],[[65,111],[65,138]],
    [[85,94],[125,94]],[[101,94],[101,138]],[[109,94],[109,138]],
    [[48,136],[60,140],[81,143],[111,142],[125,139],[134,129]],
]
sheet = dict(id="christmas-sleigh-100",title="Christmas Gift Sleigh",count=100,
             details=details,eyes=[],anchors=outline)
sheet["points"] = renderer["sample"](outline,100)
sheet["labels"] = renderer["layout"](sheet["points"],details)
out = ROOT / "public/seasonal-printables/christmas-sleigh-100"
out.mkdir(parents=True,exist_ok=True)
for paper in ("A4","Letter"):
    for answer in (False,True):
        renderer["render"](sheet,paper,answer,out/f"{paper}-{'Solution' if answer else 'Puzzle'}.pdf")
