"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { TreePine } from "lucide-react";
import { useLocale } from "next-intl";

export default function ChristmasNav({ placement }: { placement: "header" | "footer" }) {
  const locale = useLocale();
  if (locale !== "en" && locale !== "es") return null;
  const es = locale === "es";
  return <a href={(es ? "/es" : "") + "/christmas-printables/"}
    className={placement === "header"
      ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-900 px-2.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 sm:px-3 sm:text-sm"
      : "mb-10 flex items-center justify-between gap-4 rounded-2xl border border-emerald-700 bg-emerald-950 px-5 py-4 text-emerald-50 hover:bg-emerald-900"}
    onClick={() => sendGAEvent("event", "christmas_collection_click", { language: locale, placement })}>
    <span className="flex items-center gap-2"><TreePine size={18} aria-hidden="true" />
      <span>{placement === "footer" ? (es ? "Actividades de Navidad para imprimir" : "Christmas printables") : (es ? "Navidad" : "Christmas")}</span></span>
    {placement === "footer" && <span className="text-sm font-semibold text-amber-200">{es ? "Ver colección" : "Browse collection"} →</span>}
  </a>;
}
