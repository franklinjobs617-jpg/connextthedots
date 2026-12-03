import { ornaments, calendarUrl, type AdventLocale } from "@/lib/advent/calendar";

export async function makeGiftTags(lang: AdventLocale, day: number, paper: "A4" | "Letter") {
  const [{ jsPDF }, { default: makeQR }] = await Promise.all([import("jspdf"), import("qrcode-generator")]);
  const pdf = new jsPDF({ format: paper.toLowerCase(), unit: "mm" });
  const es = lang === "es", art = ornaments[day - 1];
  const url = "https://connectthedotsprintable.online" + calendarUrl(lang) + "#day=" + day + "&via=share";
  const qr = makeQR(0, "M");
  qr.addData(url); qr.make();
  const w = pdf.internal.pageSize.getWidth();
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(22);
  pdf.text(es ? "Etiquetas de regalo de Adviento" : "Advent gift tags", w / 2, 25, { align: "center" });
  pdf.setFont("helvetica", "normal"); pdf.setFontSize(11);
  pdf.text(es ? "Recorta las dos tarjetas. Escribe los nombres y ata una al regalo." : "Cut out both tags. Add the names, punch the small circle and tie one to a gift.", w / 2, 34, { align: "center" });
  for (const top of [48, 146]) {
    const left = (w - 150) / 2;
    pdf.setDrawColor(75, 90, 81); pdf.setLineWidth(0.35); pdf.roundedRect(left, top, 150, 84, 3, 3);
    pdf.circle(left + 7, top + 7, 2);
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(10);
    pdf.text(es ? "ADVIENTO" : "CHRISTMAS POST", left + 15, top + 9);
    pdf.setFont("times", "bold"); pdf.setFontSize(19);
    pdf.text((es ? "Día " : "Day ") + day + " · " + art[lang], left + 8, top + 23);
    pdf.setFillColor(233, 241, 224); pdf.setDrawColor(33, 79, 65);
    const points = art.points.map(([x, y]) => [left + 4 + x * .48, top + 23 + y * .43]);
    pdf.lines(points.slice(1).map(([x,y],i) => [x-points[i][0], y-points[i][1]]), points[0][0], points[0][1], [1,1], "FD", true);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(12);
    pdf.text(es ? "Para" : "To", left + 56, top + 39); pdf.line(left+56,top+44,left+103,top+44);
    pdf.text(es ? "De" : "From", left + 56, top + 57); pdf.line(left+56,top+62,left+103,top+62);
    const modules = qr.getModuleCount(), cell = 29 / (modules + 8);
    pdf.setFillColor(19, 44, 38);
    for (let r=0;r<modules;r++) for(let c=0;c<modules;c++) if(qr.isDark(r,c)) pdf.rect(left+111+(c+4)*cell,top+31+(r+4)*cell,cell+.015,cell+.015,"F");
    pdf.link(left+111,top+31,29,29,{url});
    pdf.setFontSize(10); pdf.textWithLink(es ? "Escanea para jugar al mismo reto." : "Scan to play this ornament puzzle.",left+56,top+76,{url});
  }
  pdf.setFontSize(9);pdf.text("ConnectTheDotsPrintable.online",w/2,251,{align:"center"});
  await pdf.save("advent-"+lang+"-"+day+"-"+paper+"-gift-tags.pdf", { returnPromise: true });
}
