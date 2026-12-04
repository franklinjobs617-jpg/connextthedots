"""Render the original Alpine Clock Tower with the existing segmented PDF renderer."""
import hashlib
import importlib.util
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("segmented", root / "scripts/adults-second-wave-20261107/frozen-adapter.py")
adapter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(adapter)
ident = "alpine-clock-tower"
title = "Alpine Clock Tower"
folder = root / "public/printables" / ident
folder.mkdir(parents=True, exist_ok=True)
path = adapter.path
ellipse = adapter.ellipse
segments = [
    path("tower silhouette", [[47,221],[47,143],[31,143],[46,126],[62,102],[83,76],[105,60],[128,77],[148,102],[164,126],[179,143],[163,143],[163,221]], False, 7.6),
    path("roof snow line", [[45,136],[57,130],[68,114],[84,96],[105,77],[126,96],[142,114],[153,130],[165,136]], False, 9),
    path("clock rim", ellipse(105,117,19,19,16), True, 7.5),
    path("clock hands", [[105,105],[105,117],[114,121]], False, 7.6),
    path("left window", [[57,187],[57,160],[62,152],[69,150],[76,153],[81,160],[81,187]], True, 8.5),
    path("right window", [[129,187],[129,160],[134,152],[141,150],[148,153],[153,160],[153,187]], True, 8.5),
    path("arched entrance", [[91,220],[91,166],[94,159],[101,153],[109,153],[116,159],[119,166],[119,220]], False, 8.3),
    path("left masonry", [[56,197],[65,199],[75,197],[82,199],[75,207],[65,209],[56,207]], False, 8.3),
    path("right masonry", [[128,199],[137,197],[145,199],[154,197],[154,207],[145,209],[135,207],[128,209]], False, 8.3),
    path("front steps", [[30,223],[41,230],[169,230],[180,223]], False, 10),
    path("left pine", [[14,213],[24,202],[18,202],[26,191],[21,191],[32,174],[41,191],[36,191],[41,202],[35,202],[42,214],[35,217],[21,217]], True, 10),
    path("right pine", [[168,214],[175,201],[169,201],[179,189],[174,189],[184,171],[192,189],[187,189],[194,201],[188,201],[195,214],[188,217],[175,217]], True, 10),
]
points, edges = [], []
for s in segments:
    s["start"] = len(points) + 1
    points.extend(s["points"])
    s["end"] = len(points)
    edges.extend(zip(s["points"], s["points"][1:] + (s["points"][:1] if s["closed"] else [])))
assert min(math.dist(a,b) for i,a in enumerate(points) for b in points[i+1:]) >= 3.3
print("dots", len(points), flush=True)
labels = adapter.u.layout(points, edges)
geometry = dict(id=ident, title=title, count=len(points), segments=segments, points=points, edges=edges, labels=labels)
(folder / "geometry.json").write_text(json.dumps(geometry, separators=(",", ":")) + "\n")
fitz = adapter.u.fitz
for paper in ["A4", "Letter"]:
    for solution in [False, True]:
        kind = "Solution" if solution else "Puzzle"
        dest = folder / f"{paper}-{kind}.pdf"
        adapter.render(geometry, paper, solution, dest)
        with fitz.open(dest) as pdf:
            for xref in pdf[0].get_contents():
                stream = pdf.xref_stream(xref)
                pdf.update_stream(xref, stream.replace(b" | PRIVATE PROTOTYPE", b""))
            pdf.xref_set_key(pdf.pdf_catalog(), "Lang", "(en)")
            result = pdf.tobytes(deflate=True, no_new_id=True)
        dest.write_bytes(result)
        with fitz.open(dest) as pdf:
            pdf[0].get_pixmap(matrix=fitz.Matrix(1.35,1.35), alpha=False).save(dest.with_suffix(".png"))
        if paper == "Letter":
            dest.with_suffix(".png").unlink()
contract = {"count": len(points), "segments": [{k:s[k] for k in ("name","start","end","closed")} for s in segments],
            "geometrySha256": hashlib.sha256((folder/"geometry.json").read_bytes()).hexdigest()}
(folder / "task.json").write_text(json.dumps(contract, indent=2) + "\n")
