// Collection-only activities. They have static downloads and an anchor, no new detail route.
export const newHundred = [
    { id: "sea-turtle-100", title: "Sea turtle", es: "Tortuga marina", it: "Tartaruga marina",
        note: "Start at the head. Trace each flipper, taking care at the inward turns. The shell pattern is already drawn." },
    { id: "rocket-100", title: "Rocket", es: "Cohete", it: "Razzo",
        note: "From the nose, follow the fins and zigzag through the flame. The round window is already drawn." },
    { id: "lighthouse-100", title: "Lighthouse", es: "Faro", it: "Faro",
        note: "Look for the small turns at the balcony. Continue over the rocks and along the base before heading back up." },
];

export function localizedHundred(language: "es" | "it") {
    return newHundred.map(item => ({
        id: item.id, title: item[language], count: 100, segments: [],
        exports: ["A4", "Letter"].flatMap(paper => ["Puzzle", "Solution"].map(kind => {
            const path = `/localized-printables/${language}/${item.id}/v1/${item.id}-${language}-${paper}-${kind}`;
            return { paper, kind, pdf: path + ".pdf", preview: path + ".png" };
        })),
    }));
}
