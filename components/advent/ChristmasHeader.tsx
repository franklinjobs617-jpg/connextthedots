"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { CalendarDays, Mail, Printer, TreePine } from "lucide-react";
import Link from "next/link";
import { calendarUrl, type AdventLocale } from "@/lib/advent/calendar";
import "./christmas-header.css";

const copy = {
  en: {
    title: "Christmas workshop",
    links: ["Christmas printables", "Daily Advent puzzle", "Make a postcard", "Pass the tree"],
    compact: ["Printables", "Daily puzzle", "Postcards", "Tree relay"],
  },
  es: {
    title: "Taller de Navidad",
    links: ["Imprimibles de Navidad", "Reto diario de Adviento", "Crea una postal", "Pasa el árbol"],
    compact: ["Imprimibles", "Reto del día", "Postales", "Pasa el árbol"],
  },
};

export default function ChristmasHeader({ lang, pathname }: { lang: AdventLocale; pathname: string }) {
  const text = copy[lang];
  const collection = (lang === "es" ? "/es" : "") + "/christmas-printables/";
  const isCollection = pathname === "/christmas-printables" || pathname === "/christmas-printables/";
  const workshop = isCollection ? "" : collection;
  const activities = [
    { destination: "collection", href: collection, icon: Printer, current: isCollection },
    { destination: "advent", href: calendarUrl(lang) + "?from=header", icon: CalendarDays, current: pathname.startsWith("/christmas-dot-to-dot-advent-calendar") },
    { destination: "postcard", href: workshop + "#advent-postcard", icon: Mail },
    { destination: "tree_relay", href: workshop + "#decorate-tree", icon: TreePine },
  ];
  return <nav className="christmas-header" aria-label={text.title}>
    <div className="christmas-header-inner">
      <strong className="christmas-header-title">{text.title}</strong>
      <ul>
        {activities.map(({ destination, href, icon: Icon, current }, i) => <li key={destination}>
          <Link href={href} prefetch={false} aria-label={text.links[i]} aria-current={current ? "page" : undefined}
            onClick={() => {
              const common = { language: lang, placement: "header" };
              sendGAEvent("event", "christmas_nav_select", { ...common, destination });
              if (destination === "collection") sendGAEvent("event", "christmas_collection_click", common);
            }}>
            <Icon width={17} height={17} aria-hidden="true"/>
            <span className="christmas-header-full">{text.links[i]}</span>
            <span className="christmas-header-compact">{text.compact[i]}</span>
          </Link>
        </li>)}
      </ul>
    </div>
  </nav>;
}
