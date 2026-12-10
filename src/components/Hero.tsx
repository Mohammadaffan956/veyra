import s from "./Hero.module.css";
import Chars from "./Chars";
import { EYE_CARD, ARROW_SM } from "../assets";

export default function Hero() {
  return (
    <section className={s.hero}>
      <div className={s.top}>
        <p className={s.eyebrow} data-reveal="label">Next-Generation Contact Lenses</p>
        <h1 className={s.headline} aria-label="See everything. Feel nothing." data-reveal="headline">
          <Chars text="See everything." />
          <Chars text="Feel nothing." className={s.blue} />
        </h1>
      </div>

      <div className={s.callout} data-reveal="callout">
        <div className={s.card}>
          <div className={s.cardRow}>
            <div className={s.cardText}>
              <span>16 hours</span>
              <span className={s.muted}>All-Day Comfort</span>
            </div>
            <a href="#" className={s.more}>
              More
              <img src={ARROW_SM} width={10.8536} height={10.8536} alt="" />
            </a>
          </div>
          <img className={s.eye} src={EYE_CARD} width={940} height={788} alt="Close-up of a blue eye" />
        </div>
        <div className={s.pager} aria-hidden="true">
          <i className={s.dotOn} /><i className={s.dot} /><i className={s.dot} /><i className={s.dot} />
        </div>
      </div>

      <div className={s.bottom}>
        <p data-reveal="body">
          A new class of daily silicone hydrogel lenses engineered for exceptional oxygen flow, moisture retention, and zero-gravity comfort all day long.
        </p>
        <div className={s.buttons} data-reveal="buttons">
          <a href="#" className={s.primary}>Explore Technology</a>
          <a href="#" className={s.outline}>Learn More</a>
        </div>
      </div>

      <div className={s.scroll} data-reveal="scroll">
        <span>Scroll down</span>
        <span className={s.circle} aria-hidden="true">↓</span>
      </div>
    </section>
  );
}
