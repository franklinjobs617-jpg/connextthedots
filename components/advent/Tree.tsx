import { ornaments } from "@/lib/advent/calendar";

const rows = [6, 5, 4, 3, 3, 2, 1];
const colors = ["#df6854", "#f4c86c", "#b8d6ca", "#f3a79c"];

export default function Tree({ progress, day }: { progress: number[]; day: number }) {
  let i = 0;
  return <svg viewBox="0 0 400 400" aria-hidden="true" className="advent-tree">
    <defs>
      <pattern id="pine-grain" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M2 3l2 -2" stroke="#efefcd" strokeOpacity=".16" strokeWidth="1.1"/></pattern>
    </defs>
    <g fill="#f6dd97">{[[46,99],[337,112],[60,240],[349,274],[107,46],[302,57]].map(([x,y])=><path key={x} d={`M${x} ${y-5}q0 5 5 5q-5 0 -5 5q0 -5 -5 -5q5 0 5 -5`}/>)}</g>
    <ellipse cx="200" cy="365" rx="119" ry="8" fill="#092e27" opacity=".32"/>
    <path d="M187 317h26v45h-26z" fill="#ae7456"/>
    <path d="M200 43Q168 106 119 144l28-2Q122 182 82 209l31-1Q80 258 47 282l27 2-37 40Q109 351 200 342q89 9 163-18l-37-40 27-2q-33-24-66-74l31 1q-40-27-65-67l28 2Q232 106 200 43Z" fill="#619784"/>
    <path d="M200 46q-29 55-74 94 58 20 117-3l34 5Q229 99 200 46Z" fill="#a8c8a6"/>
    <path d="M145 145q-27 40-58 62 86 25 168-11l55 10q-36-28-59-63-52 14-106 2Z" fill="#86b59e"/>
    <path d="M109 213q-34 47-58 67 102 24 185-5l109 5q-34-33-60-70-95 30-176 3Z" fill="#75a993"/>
    <path d="M200 42L35 324q151 32 330 0Z" fill="url(#pine-grain)"/>
    {rows.map((count,r)=>Array.from({length:count},(_,col)=>{
      const idx=i++, d=idx+1, x=200+(col-(count-1)/2)*48, y=316-r*42;
      const lit=progress[idx]===ornaments[idx].points.length;
      return <g key={d} transform={`translate(${x} ${y})`}>
        {day===d && <circle r="17" fill="none" stroke="#fff3b8" strokeWidth="1.6" strokeDasharray="2 3"/>}
        {lit ? <polygon points={ornaments[idx].points.map(([a,b])=>`${(a-50)*.31},${(b-50)*.31}`).join(" ")} fill={colors[idx%4]} stroke="#25493b" strokeWidth="1.2"/> :
          <><path d="M0-13v4" stroke="#3b6553" strokeWidth="2"/><circle r="9.8" fill={day===d?"#fff0b3":"#e6edcd"} stroke="#698e75"/><text textAnchor="middle" y="3.6" fontSize="10" fontWeight="bold" fill="#29493e">{d}</text></>}
      </g>;
    }))}
  </svg>;
}
