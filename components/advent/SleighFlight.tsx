"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { AdventLocale } from "@/lib/advent/calendar";

export default function SleighFlight({ lang }: { lang: AdventLocale }) {
  const sky = useRef<HTMLSpanElement>(null);
  const [december, setDecember] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    function readPreferences() {
      setDecember(new Date().getMonth() === 11);
      try { setPaused(sessionStorage.getItem("advent-motion-paused") === "1"); } catch {}
    }
    const frame = window.requestAnimationFrame(readPreferences);
    window.addEventListener("focus", readPreferences);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("focus", readPreferences);
    };
  }, []);
  useEffect(() => {
    if (!december || !sky.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(sky.current);
    return () => observer.disconnect();
  }, [december]);
  if (!december) return null;
  const label = lang === "es"
    ? (paused ? "Reanudar la animación" : "Pausar la animación")
    : (paused ? "Resume animation" : "Pause animation");
  return <>
    <span ref={sky} className="sleigh-sky" aria-hidden="true" data-running={visible && !paused}>
      <span className="sleigh-snow" />
      <span className="sleigh-lane"><span className="sleigh-team" /></span>
    </span>
    <button type="button" className="sleigh-control" aria-label={label} title={label} onClick={() => {
      setPaused(!paused);
      try { sessionStorage.setItem("advent-motion-paused", paused ? "0" : "1"); } catch {}
    }}>{paused ? <Play size={14}/> : <Pause size={14}/>}</button>
  </>;
}
