"use client";

import { useId } from "react";
import type { AdventLocale } from "@/lib/advent/calendar";

type Props = {
  lang: AdventLocale;
  points: readonly (readonly number[])[];
  step: number;
  ready: boolean;
  onConnect: (index: number) => void;
};

export default function OrnamentPuzzle({ lang, points, step, ready, onConnect }: Props) {
  const pattern = useId();
  const es = lang === "es";
  const done = step === points.length;
  const positions = points.map(([x, y]) => [x * 3.3 + 1, y * 2.55 + 4]);
  const connect = (index: number) => onConnect(index);
  return (
    <svg className="advent-board" viewBox="0 0 336 263" role="group"
        onClick={e=>{
          // Resolve overlapping touch targets to the nearest numbered center.
          const svg=e.currentTarget, matrix=svg.getScreenCTM();
          if(!matrix) return;
          const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
          const distances=positions.map(([x,y])=>Math.hypot(x-point.x,y-point.y));
          const nearest=Math.min(...distances);
          if(nearest<=24) connect(distances.indexOf(nearest));
        }} aria-label={es?"Une los puntos en orden":"Connect the numbered dots in order"}>
        <defs><pattern id={pattern} x="4" y="4" width="14" height="14" patternUnits="userSpaceOnUse"><circle r=".85" cx="2" cy="2" fill="#d4d7c6"/></pattern></defs>
        <rect width="336" height="263" fill={`url(#${pattern})`}/>
        {done && <polygon points={positions.join(" ")} fill="#ecbd66" stroke="#284e41" strokeWidth="2.8"/>}
        <polyline points={positions.slice(0,step).join(" ")} fill="none" stroke="#296349" strokeWidth="3" strokeLinejoin="round"/>
        {positions.map(([x,y],i)=><g key={i} role="button" tabIndex={ready&&!done?0:-1} aria-disabled={!ready||done} aria-label={`${es?"Punto":"Dot"} ${i+1}`}
          onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();connect(i);}}} className="advent-dot" transform={`translate(${x},${y})`}>
          <circle r="18" fill="transparent"/>
          {i===step && <circle r="14.5" fill="#ffe8a6" stroke="#ad7b26" strokeWidth="1.3"/>}
          <circle r={i===step?10.5:9.3} fill={i<step?"#27624b":"#fffdf4"} stroke="#315948" strokeWidth="1.4"/>
          <text y=".5" textAnchor="middle" dominantBaseline="central" fill={i<step?"white":"#213e32"} fontSize="12" fontWeight="bold">{i+1}</text>
        </g>)}
      </svg>
  );
}
