"use client";

import { sendGAEvent } from "@next/third-parties/google";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef } from "react";
import type { AdventLocale } from "@/lib/advent/calendar";
import { relayStartUrl, type RelaySource } from "@/lib/advent/relay";

const copy = {
  en: {
    home: "Play the 8-dot Christmas relay",
    description: "Solve one puzzle, then pass the tree to a friend.",
    other: "Light the tree with friends",
  },
  es: {
    home: "Juega al reto navideño de 8 puntos",
    description: "Resuelve un reto y pasa el árbol a un amigo.",
    other: "Enciende el árbol con amigos",
  },
};

export default function RelayLink({ lang, source, className }: {
  lang: AdventLocale;
  source: RelaySource;
  className?: string;
}) {
  const entry = useRef<HTMLAnchorElement>(null);
  const impressionSent = useRef(false);
  const descriptionId = useId();
  const isHome = source === "home";
  const words = copy[lang];

  const track = useCallback((event: "impression" | "entry") => {
    if (event === "impression") {
      if (impressionSent.current) return;
      impressionSent.current = true;
    }
    sendGAEvent("event", `christmas_relay_${event}`, {
      language: lang, entry_source: source, destination: "tree_relay", invite_wave: 0,
    });
  }, [lang, source]);

  useEffect(() => {
    if (!entry.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([record]) => {
      if (record.intersectionRatio >= 0.5) {
        track("impression");
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(entry.current);
    return () => observer.disconnect();
  }, [track]);

  const label = isHome ? words.home : words.other;
  const content = <>
    <span>{label} <span aria-hidden="true">→</span></span>
    {isHome && <small id={descriptionId}>{words.description}</small>}
  </>;
  const props = {
    ref: entry,
    className,
    href: relayStartUrl(lang, source),
    "aria-label": label,
    "aria-describedby": isHome ? descriptionId : undefined,
    onClick: () => {
      track("impression");
      track("entry");
    },
  };

  // Keep native hash navigation for links within the existing Advent page.
  return source === "advent" || source === "daily_complete"
    ? <a {...props}>{content}</a>
    : <Link {...props} prefetch={false}>{content}</Link>;
}
