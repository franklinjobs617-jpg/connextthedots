import { frenchHundredSheets } from "./french-hundred";
import { originalSheet, sheetAsset } from "./original-sheets";
import worksheets from "@/public/localized-printables/manifest.json";

export type NumberedPick = {
    id: string;
    title: string;
    count: number;
    language: string;
    detailPage: string;
    preview: string;
    puzzle: string;
    answer: string;
};

function originalPick(id: string): NumberedPick {
    const sheet = originalSheet(id);
    return {
        id, title: sheet.title, count: sheet.count, language: "en",
        detailPage: `/printables/${id}/`,
        preview: sheetAsset(sheet, "A4", "Puzzle", "png"),
        puzzle: sheetAsset(sheet, "A4", "Puzzle"),
        answer: sheetAsset(sheet, "A4", "Solution"),
    };
}

// Reuse the same published worksheets and anchors as LocalizedWorksheetCards.
// Resolve pairs on the server so a listing can never point to a guessed file.
export function numberedPicks(locale: string): NumberedPick[] {
    const local = worksheets.filter(sheet => sheet.locale === locale);
    const sheets = locale === "fr" ? [...frenchHundredSheets, ...local] : local;
    const picks = sheets.map(sheet => {
        const puzzle = sheet.exports.find(file => file.paper === "A4" && file.kind === "Puzzle");
        const answer = sheet.exports.find(file => file.paper === "A4" && file.kind === "Solution");
        if (!puzzle || !answer) throw new Error(`Missing A4 pair for ${sheet.id}`);
        return {
            id: sheet.id, title: sheet.title, count: sheet.count, language: locale,
            detailPage: `/${locale}/printable-connect-the-dots/#${sheet.id}`,
            preview: puzzle.preview, puzzle: puzzle.pdf, answer: answer.pdf,
        };
    });
    if (!picks.length) picks.push(originalPick("swan-90"), originalPick("elephant-100"));
    if (!picks.some(sheet => sheet.count > 100)) picks.push(originalPick("shark-140"));
    return picks;
}
