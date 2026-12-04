import { calendarUrl, ornaments, type AdventLocale } from "@/lib/advent/calendar";

type Paper = "A4" | "Letter";

export async function exportPostcard(lang: AdventLocale, day: number, paper: Paper) {
  const [{ jsPDF }, { default: makeQR }] = await Promise.all([import("jspdf"), import("qrcode-generator")]);
  const pdf = new jsPDF({ format: paper.toLowerCase(), orientation: "landscape", compress: true });
  const es = lang === "es";
  const left = (pdf.internal.pageSize.getWidth() - 178) / 2;
  const top = 43;
  const url = "https://connectthedotsprintable.online" + calendarUrl(lang) + "#day=" + day + "&via=postcard";
  const qr = makeQR(0, "M");
  qr.addData(url);
  qr.make();

  pdf.setTextColor(24, 63, 54);
  pdf.setFont("times", "bold");
  pdf.setFontSize(23);
  pdf.text(es ? "Una postal de Adviento" : "An Advent postcard", left, 25);
  pdf.setFont("helvetica");
  pdf.setFontSize(11);
  pdf.text(es ? "Recorta la postal y escribe un mensaje a mano." : "Cut out the postcard and write a note by hand.", left, 34);
  pdf.setDrawColor(57, 88, 71);
  pdf.roundedRect(left, top, 178, 107, 3, 3);
  pdf.setFont("times", "bold");
  pdf.setFontSize(20);
  pdf.text(es ? day + " de diciembre" : "December " + day, left + 9, top + 17);
  pdf.setFont("helvetica");
  pdf.setFontSize(10);
  pdf.text(es ? "Para" : "To", left + 9, top + 30);
  pdf.text(es ? "De" : "From", left + 9, top + 90);
  pdf.setLineWidth(.2);
  for (const y of [32, 45, 56, 67, 78, 93]) pdf.line(left + (y === 32 || y === 93 ? 23 : 9), top + y, left + 103, top + y);
  pdf.line(left + 111, top + 8, left + 111, top + 99);

  const x = left + 120;
  const stamp = ornaments[day - 1].points.map(([px, py]) => [x + px * .47, top + 4 + py * .42]);
  pdf.setDrawColor(31, 77, 64);
  pdf.setFillColor(245, 226, 176);
  pdf.lines(stamp.slice(1).map(([px, py], i) => [px - stamp[i][0], py - stamp[i][1]]), stamp[0][0], stamp[0][1], [1,1], "FD", true);
  const modules = qr.getModuleCount(), unit = 30 / (modules + 8), qx = left + 129, qy = top + 52;
  pdf.setFillColor(20, 41, 37);
  for (let j=0; j<modules; j++) for (let k=0; k<modules; k++) {
    if (qr.isDark(j, k)) pdf.rect(qx + (k + 4) * unit, qy + (j + 4) * unit, unit + .012, unit + .012, "F");
  }
  pdf.link(qx, qy, 30, 30, {url});
  pdf.setFontSize(10);
  pdf.textWithLink(es ? "Escanea para jugar" : "Scan to play the puzzle", qx + 15, top + 88, {url, align:"center"});
  pdf.setFontSize(7.8);
  pdf.text("ConnectTheDotsPrintable.online", left + 144, top + 100, {align:"center"});
  await pdf.save(`advent-postcard-${lang}-${day}-${paper}.pdf`, {returnPromise:true});
}

export async function exportTree(lang: AdventLocale, count: number, paper: Paper, tree: SVGSVGElement) {
  const { jsPDF } = await import("jspdf");
  const svg = tree.cloneNode(true) as SVGSVGElement;
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("width", "960");
  svg.setAttribute("height", "960");
  const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:"image/svg+xml"}));
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 960;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Missing canvas context");
    ctx.fillStyle = "#f8f6e9";
    ctx.fillRect(0, 0, 960, 960);
    ctx.drawImage(image, 0, 0);
    const pdf = new jsPDF({ format:paper.toLowerCase(), compress: true });
    const mid = pdf.internal.pageSize.getWidth() / 2;
    pdf.setTextColor(24, 65, 53);
    pdf.setFont("times", "bold");
    pdf.setFontSize(25);
    pdf.text(lang === "es" ? "Nuestro árbol de Navidad" : "Our Christmas tree", mid, 31, {align:"center"});
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", mid - 87, 49, 174, 174);
    pdf.setFont("helvetica");
    pdf.setFontSize(12);
    pdf.text(count + " / 24 " + (lang === "es" ? "adornos" : "ornaments"), mid, 235, {align:"center"});
    pdf.setFontSize(9);
    pdf.text("ConnectTheDotsPrintable.online", mid, 247, {align:"center"});
    await pdf.save(`christmas-tree-${lang}-${paper}.pdf`, {returnPromise:true});
  } finally { URL.revokeObjectURL(source); }
}
