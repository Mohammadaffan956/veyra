import s from "./Features.module.css";
import { ARROW_LG } from "../assets";

export const FEATURES = [
  { title: "Oxygen Flow", copy: "Micro-channels optimized to maximize oxygen permeability for healthier, whiter eyes throughout the day." },
  { title: "UV Shield", copy: "Integrated protective layering blocks harmful ultraviolet rays without affecting natural color perception." },
  { title: "Moisture Matrix", copy: "A moisture-retaining polymer layer that prevents dry-eye fatigue from morning until late at night." },
  { title: "Precision Optics", copy: "An ultra-thin, smooth surface engineered to direct light precisely into the pupil with minimal aberration." },
];

type Props = { active: number | null; onActive: (i: number | null) => void };

export default function Features({ active, onActive }: Props) {
  return (
    <section className={s.features}>
      <h2 className={s.heading}>
        <span className={s.l1}>Four Layers.</span>
        <span className={s.l2}>One Invisible Feeling.</span>
      </h2>
      <p className={s.lead}>
        Every single layer of Veyra contact lenses is individually designed to function seamlessly in harmony with your eye's natural anatomy.
      </p>
      <div className={s.cards}>
        {FEATURES.map((f, i) => (
          <article
            key={f.title}
            tabIndex={0}
            className={s.card}
            data-active={active === i}
            onPointerEnter={(e) => e.pointerType === "mouse" && onActive(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && onActive(null)}
            onFocus={() => onActive(i)}
            onBlur={() => onActive(null)}
          >
            <div className={s.head}>
              <h3 className={s.title}>{f.title}</h3>
              <span className={s.num}>{`0${i + 1}`}</span>
            </div>
            <p className={s.copy}>{f.copy}</p>
            <div className={s.arrowRow}>
              <div className={s.arrowInner}>
                <img src={ARROW_LG} width={20.8536} height={20.8536} alt="" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
