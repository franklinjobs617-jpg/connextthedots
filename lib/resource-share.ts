import { siteConfig } from "./metadata";

// Only these public English resources participate. Never forward the address
// bar, upload data, gallery IDs, invitation codes or the answer/combined PDF.
const destinations = {
  home: ["/", "Connect the dots generator"],
  printables: ["/printable-connect-the-dots/", "Printable connect the dots"],
  dot: ["/dot-to-dot-printable/", "Free dot to dot printables"],
  adult: ["/connect-the-dots-for-adults/", "Connect the dots for adults"],
  hundred: ["/connect-the-dots-1-to-100/", "100-dot printables"],
} as const;

export type SharePage = keyof typeof destinations;
export type ShareSurface = SharePage | "editor" | "moth";
export type Paper = "A4" | "Letter";
export const worksheets = [
  { id: "elephant-100", title: "Elephant · 100 dots" },
  { id: "hot-air-balloon-100", title: "Hot-air balloon · 100 dots" },
  { id: "seahorse-100", title: "Seahorse · 100 dots" },
  { id: "sea-turtle-100", title: "Sea turtle · 100 dots" },
  { id: "rocket-100", title: "Rocket · 100 dots" },
  { id: "lighthouse-100", title: "Lighthouse · 100 dots" },
  { id: "moon-moth-300", title: "Moon Moth · 300 dots" },
] as const;

export function sharePage(pathname: string, locale: string) {
  if (locale !== "en") return;
  const path = pathname.endsWith("/") ? pathname : pathname + "/";
  return (Object.keys(destinations) as SharePage[]).find(key => destinations[key][0] === path);
}

export function resource(surface: ShareSurface, sheet: string, paper: Paper) {
  const item = worksheets.find(entry => entry.id === sheet);
  if (item) {
    const stem = item.id === "moon-moth-300"
      ? "/original-challenges/moon-moth-300/moon-moth-300"
      : `/printables/${item.id}/v1/${item.id}`;
    const size = paper === "Letter" ? "Letter" : "A4";
    return {
      url: `${siteConfig.baseUrl}${stem}-${size}-Puzzle.pdf`,
      title: `${item.title} · ${size === "Letter" ? "US Letter" : size}`,
      kind: "worksheet" as const, id: item.id, size,
    };
  }
  const key = surface === "editor" ? "home" : surface === "moth" ? "printables" : surface;
  const [path, title] = destinations[key];
  return { url: siteConfig.baseUrl + path, title, kind: key === "home" ? "generator" as const : "collection" as const, id: key, size: "none" };
}

const networkBase = {
  twitter: "https://twitter.com/intent/tweet?url=",
  facebook: "https://www.facebook.com/sharer/sharer.php?u=",
  linkedin: "https://www.linkedin.com/sharing/share-offsite/?url=",
  reddit: "https://www.reddit.com/submit?url=",
  classroom: "https://classroom.google.com/share?url=",
} as const;
type Network = keyof typeof networkBase;
type Target = ReturnType<typeof resource>;

export function shareHref(channel: Network, target: Target) {
  return networkBase[channel] + encodeURIComponent(target.url);
}

export function recordShare(surface: ShareSurface, target: Target,
  method: Network | "panel" | "clipboard" | "qr" | "native" | "pdf" | "attachment",
  result: "open" | "copied" | "manual" | "handoff" | "returned" | "cancelled" | "failed" | "shown") {
  // A handoff cannot establish delivery. Never send URLs, file content or exception text.
  try {
    const ga = (window as Window & { gtag?: (cmd: "event", name: string, data: object) => void }).gtag;
    const event = method === "classroom" ? "classroom_share_handoff"
      : method === "pdf" ? "resource_pdf_" + result : "resource_share_" + result;
    const customPdf = method === "pdf" || method === "attachment";
    ga?.("event", event, {
      method, share_surface: surface, content_type: customPdf ? "custom_pdf" : target.kind,
      item_id: customPdf ? "custom" : target.id, paper_size: customPdf ? "A4" : target.size,
    });
  } catch { /* Analytics is optional. */ }
}

export function footerShare(page: SharePage | undefined, network: Exclude<Network, "classroom">, fallback: string) {
  if (!page) return { href: fallback };
  const target = resource(page, "", "A4");
  return {
    href: shareHref(network, target),
    "aria-label": `Share ${target.title} via ${network === "twitter" ? "X / Twitter" : network}`,
    onClick: () => recordShare(page, target, network, "handoff"),
  };
}
