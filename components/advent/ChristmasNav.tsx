"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { TreePine } from "lucide-react";
import { useLocale } from "next-intl";

export default function ChristmasNav() {
  const locale = useLocale();
  if (locale !== "en" && locale !== "es") return null;
  const es = locale === "es";
  const title = es ? "Actividades de Navidad para imprimir" : "Christmas printables";
  return <a href={(es ? "/es" : "") + "/christmas-printables/"}
    className="mb-10 flex items-center justify-between gap-4 rounded-2xl border border-emerald-700 bg-emerald-950 px-5 py-4 text-emerald-50 hover:bg-emerald-900"
    onClick={() => sendGAEvent("event", "christmas_collection_click", { language: locale, placement: "footer" })}>
    <span className="flex items-center gap-2"><TreePine size={18} aria-hidden="true" />
      <span>{title}</span></span>
    <span className="text-sm font-semibold text-amber-200">{es ? "Ver colección" : "Browse collection"} →</span>
  </a>;
}
