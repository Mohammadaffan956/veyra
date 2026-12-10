import { useEffect, useRef, useState } from "react";
import s from "./Cursor.module.css";

const QUERY = "(hover: hover) and (pointer: fine)";

export default function Cursor() {
  const [enabled] = useState(() => window.matchMedia(QUERY).matches);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { ...target };
    let raf = 0, last = performance.now();

    const move = (e: MouseEvent) => {
      target.x = e.clientX; target.y = e.clientY;
      el.dataset.visible = "true";
    };
    const out = (e: MouseEvent) => { if (!e.relatedTarget) el.dataset.visible = "false"; };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const k = 1 - Math.pow(0.7, (now - last) / 16.67);
      last = now;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      el.style.setProperty("--x", `${pos.x}px`);
      el.style.setProperty("--y", `${pos.y}px`);
    };
    window.addEventListener("mousemove", move);
    document.addEventListener("mouseout", out);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseout", out);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} className={s.cursor} data-visible="false" aria-hidden="true" />;
}
