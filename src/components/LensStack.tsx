import type { CSSProperties } from "react";
import s from "./LensStack.module.css";
import { LENS, LENS_SIZE } from "../assets";

const OFFSETS = [-1.5, -0.5, 0.5, 1.5];

export default function LensStack({ active }: { active: number | null }) {
  return (
    <div className={s.box} data-scene="lens" aria-hidden="true">
      {LENS.map((src, i) => (
        <div key={src} className={s.layer} style={{ "--i": OFFSETS[i] } as CSSProperties}>
          <img className={s.img} src={src} width={LENS_SIZE[i][0]} height={LENS_SIZE[i][1]} alt="" />
          <span className={s.dot} data-on={active === i} />
        </div>
      ))}
    </div>
  );
}
