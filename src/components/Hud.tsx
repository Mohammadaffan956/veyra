import s from "./Hud.module.css";

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
};
const arc = ([from, to]: [number, number]) =>
  `M ${point(from, 265)} A 265 265 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, 265)}`;
const circle = (r: number, from: number) =>
  `M ${point(from, r)} A ${r} ${r} 0 1 1 ${point(from + 180, r)} A ${r} ${r} 0 1 1 ${point(from, r)}`;

const RING: [number, number][] = [[121, 257], [270, 338], [27, 60]];
const SCAN_Y = Array.from({ length: 51 }, (_, i) => -201 + i * 8);
const SPOKES = Array.from({ length: 24 }, (_, i) => i * 15);
const toXY = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
};

export default function Hud() {
  return (
    <div className={s.wrap}>
      <svg className={s.svg} viewBox="-320 -320 640 640" data-scene="hud" aria-hidden="true">
        <defs>
          <clipPath id="hud-clip"><circle cx="0" cy="0" r="205" /></clipPath>
          <filter id="hud-bloom" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="tightBlur" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="wideBlur" />
            <feFlood style={{ floodColor: "var(--hud-glow)" }} floodOpacity="1" result="flood" />
            <feComposite in="flood" in2="wideBlur" operator="in" result="wide" />
            <feComposite in="flood" in2="tightBlur" operator="in" result="tight" />
            <feMerge>
              <feMergeNode in="wide" />
              <feMergeNode in="tight" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className={s.scan} data-scene="hud-scan" clipPath="url(#hud-clip)">
          {SCAN_Y.map((y) => <line key={y} x1={-205} x2={205} y1={y} y2={y} />)}
        </g>

        <g className={s.mesh} data-scene="hud-mesh">
          <circle cx="0" cy="0" r="150" />
          <circle cx="0" cy="0" r="190" />
          {SPOKES.map((d) => {
            const a = toXY(d, 105), b = toXY(d, 190);
            return <line key={d} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
          })}
          {SPOKES.flatMap((d) => [150, 190].map((r) => {
            const p = toXY(d, r);
            return <circle key={`${d}-${r}`} className={s.dot} cx={p.x} cy={p.y} r={1.6} />;
          }))}
        </g>

        <g className={s.strokes} filter="url(#hud-bloom)">
          <g data-scene="hud-ring">
            {RING.map((r, i) => <path key={i} d={arc(r)} pathLength={1} data-draw />)}
          </g>
          <path d="M 0 0 H -300" pathLength={1} data-draw />
          <path d="M 0 0 H 305" pathLength={1} data-draw />
          <path className={s.white} d={circle(80, -90)} pathLength={1} data-draw />
          <path className={s.white} d={circle(105, 90)} pathLength={1} data-draw />
        </g>
      </svg>
    </div>
  );
}
