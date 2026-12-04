"use client";

import { sendGAEvent } from "@next/third-parties/google";
import type { AdventLocale } from "@/lib/advent/calendar";
import { relayStartUrl, type RelaySource } from "@/lib/advent/relay";

export default function RelayLink({ lang, source, className }: {
  lang: AdventLocale;
  source: RelaySource;
  className?: string;
}) {
  return (
    <a className={className} href={relayStartUrl(lang, source)} onClick={() =>
      sendGAEvent("event", "christmas_relay_entry", {
        language: lang, entry_source: source, destination: "tree_relay", invite_wave: 0,
      })
    }>
      {lang === "es" ? "Enciende el árbol con amigos" : "Light the tree with friends"} →
    </a>
  );
}
