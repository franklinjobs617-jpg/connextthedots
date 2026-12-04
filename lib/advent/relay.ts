import { calendarUrl, type AdventLocale } from "./calendar";

export const relayPuzzles = [0, 2, 23] as const;
export const relaySources = ["advent", "collection", "daily_complete", "home"] as const;
export type RelaySource = (typeof relaySources)[number];
export type RelayStage = 0 | 1 | 2 | 3;

export function relayStartUrl(lang: AdventLocale, source: RelaySource) {
  return `${calendarUrl(lang)}?from=${source}#tree-relay`;
}

export function relayLink(lang: AdventLocale, origin: string, id: string, stage: RelayStage) {
  return `${origin}${calendarUrl(lang)}#tree-relay=${id}.${stage}`;
}

export function readRelay(hash: string) {
  const match = /^#tree-relay=([0-9a-f]{12})\.([0-3])$/.exec(hash);
  return match ? { id: match[1], stage: Number(match[2]) as RelayStage } : null;
}

export function relaySource(search: string) {
  const from = new URLSearchParams(search).get("from");
  return relaySources.find(source => source === from) ?? "advent";
}
