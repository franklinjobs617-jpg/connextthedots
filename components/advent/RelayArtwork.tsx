import { ornaments } from "@/lib/advent/calendar";
import { relayPuzzles } from "@/lib/advent/relay";
import type { Ref } from "react";

const slots = [[81, 185], [164, 158], [121, 99]];
const colors = ["#e87570", "#ffd47c", "#fff6c7"];
const topper = "M121 27l6 13 14 2-10 10 2 15-12-7-13 7 3-15-11-10 15-2Z";

export default function RelayArtwork({ count, artworkRef }: {
  count: number;
  artworkRef: Ref<SVGSVGElement>;
}) {
  const complete = count === relayPuzzles.length;
  return (
    <svg ref={artworkRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 257" width="242" height="257"
      className="relay-tree" aria-hidden="true">
      <g fill="#ffe4a0" opacity=".8">
        <path d="M43 54v14m-7-7h14M199 86v16m-8-8h16M207 175v12m-6-6h12M34 142v10m-5-5h10"
          stroke="#ffe4a0" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="70" cy="49" r="2"/><circle cx="175" cy="32" r="2"/><circle cx="212" cy="134" r="2"/>
      </g>
      <ellipse cx="121" cy="234" rx="89" ry="8" fill="#082823" opacity=".62"/>
      <rect x="110" y="197" width="22" height="36" rx="4" fill="#b7815c"/>
      <path d="M121 55 68 124h13l-30 43h16l-32 48q85 21 172 0l-33-48h16l-30-43h14Z" fill="#428d73"/>
      <path d="M122 60 72 125q45 13 97 0ZM81 132l-27 36q60 20 132 0l-26-36Z" fill="#65a68a"/>
      <path d="M73 179q51 17 102-1m-81-43q26 8 56 0" fill="none" stroke="#e5c180" strokeWidth="2" strokeLinecap="round"/>
      {complete && <>
        <circle cx="121" cy="47" r="36" fill="#ffd991" opacity=".15"/>
        <circle cx="121" cy="47" r="28" fill="#ffd991" opacity=".23"/>
      </>}
      <path d={topper} fill={complete ? "#fff1a8" : "#3a7a65"} stroke="#e9bd75" strokeWidth="2"
        strokeDasharray={complete ? undefined : "2 3"}/>
      {relayPuzzles.map((puzzle, index) => {
        const [x, y] = slots[index];
        const lit = index < count;
        return <g key={puzzle} transform={`translate(${x} ${y})`}>
          <circle r="18" fill={lit ? "#214f43" : "#38735d"} stroke={colors[index]} strokeDasharray={lit ? undefined : "2 3"}/>
          {lit
            ? <polygon points={ornaments[puzzle].points.map(([a, b])=>`${(a - 50) * .35},${(b - 50) * .35}`).join(" ")}
                fill={colors[index]} stroke="#0d362f" strokeLinejoin="round" strokeWidth="1.4"/>
            : <text y="5" textAnchor="middle" fontSize="14" fontFamily="Georgia" fontWeight="bold" fill="#fff0c8">{index + 1}</text>}
        </g>;
      })}
    </svg>
  );
}
