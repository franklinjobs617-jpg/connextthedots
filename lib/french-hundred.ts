export const frenchHundredSheets = [
  ["elephant", "Éléphant"],
  ["montgolfiere", "Montgolfière"],
  ["hippocampe", "Hippocampe"],
].map(([slug, title]) => ({
  id: `fr-${slug}-100`,
  title,
  count: 100,
  segments: [],
  exports: ["A4", "Letter"].flatMap(paper => ["Puzzle", "Solution"].map(kind => {
    const size = paper === "A4" ? "a4" : "lettre-us";
    const base = `/exact-hundred/v1/fr/${slug}-100-${size}-${kind === "Puzzle" ? "fiche" : "corrige"}`;
    return { paper, kind, pdf: `${base}.pdf`, preview: `${base}.png` };
  })),
}));
