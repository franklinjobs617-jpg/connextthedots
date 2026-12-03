import ornaments from "./ornaments.json";
export type AdventLocale = "en" | "es";
export const path = "/christmas-dot-to-dot-advent-calendar/";
export const calendarUrl = (lang: AdventLocale) => (lang === "es" ? "/es" : "") + path;
export const pdfUrl = (lang: AdventLocale, paper: string, answer: boolean) =>
  `/advent-printables/tree-${lang}-${paper}-${answer ? "answer" : "puzzle"}.pdf`;
export { ornaments };
