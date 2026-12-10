import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./App.module.css";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import PortraitCanvas from "./components/PortraitCanvas";
import type { ZoomState } from "./components/PortraitCanvas";
import Hud from "./components/Hud";
import LensStack from "./components/LensStack";
import { PORTRAIT } from "./assets";

gsap.registerPlugin(ScrollTrigger);

// Scroll scene: one unit = one screen of scrolling.
const SCENE = {
  length: 3,
  zoom: [0, 1],
  scannerIn: [0.65, 0.4],
  ring: [0.65, 1.05],
  scan: [0.75, 0.3],
  mesh: [0.95, 0.25],
  track: [1.0, 0.7],
  extra: [1.4, 0.35],
  wash: [1.4, 0.35],
  scannerOut: [1.4, 0.3],
  lens: [1.5, 0.4],
  spread: [2.2, 0.6],
} as const;
const INTRO = { canvas: 0.6, rise: 0.45, stagger: 0.02, char: 0.4, reducedFade: 0.4 };
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const RISE = (y: number, blur: number) => ({
  from: { opacity: 0, y, filter: `blur(${blur}px)` },
  to: { opacity: 1, y: 0, filter: "blur(0px)", clearProps: "filter,transform" },
});

export default function App() {
  const rootRef = useRef<HTMLElement>(null);
  const zoomRef = useRef<ZoomState>({ zoom: 0, extra: 0 });
  const [img, setImg] = useState<ImageBitmap | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  // Load portrait + fonts
  useEffect(() => {
    let stale = false;
    (async () => {
      const fonts = Promise.all([
        document.fonts.load('400 1em "Instrument Sans"'),
        document.fonts.load('500 1em "Instrument Sans"'),
      ]).catch(() => undefined);
      let bmp: ImageBitmap | null = null;
      try {
        const res = await fetch(PORTRAIT);
        if (!res.ok) throw new Error(`Portrait failed: ${res.status}`);
        bmp = await createImageBitmap(await res.blob());
      } catch (e) {
        console.error(e);
      }
      await fonts;
      if (stale) { bmp?.close(); return; }
      setImg(bmp);
      setReady(true);
    })();
    return () => { stale = true; };
  }, []);

  // Intro
  useEffect(() => {
    if (!ready) return;
    const root = rootRef.current!;
    const q = gsap.utils.selector(root);
    const ctx = gsap.context(() => {
      const canvas = q('[data-scene="portrait"]');
      const r = (k: string) => q(`[data-reveal="${k}"]`);
      if (reducedMotion()) {
        gsap.fromTo([...canvas, ...q("[data-reveal]")], { opacity: 0 },
          { opacity: 1, duration: INTRO.reducedFade, ease: "power1.out" });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.fromTo(canvas, { opacity: 0, filter: "blur(40px)" },
        { opacity: 1, filter: "blur(0px)", duration: INTRO.canvas, clearProps: "filter" }, 0);
      const rise = (sel: Element[], at: number, y: number, blur: number, dur: number) => {
        const v = RISE(y, blur);
        tl.fromTo(sel, v.from, { ...v.to, duration: dur }, at);
      };
      rise(r("header"), 0.1, 24, 8, INTRO.rise);
      rise(r("label"), 0.1, 20, 8, INTRO.rise);
      rise(r("body"), 0.35, 30, 8, 0.5);
      tl.set(r("headline"), { opacity: 1 }, 0.35);
      q("[data-line]").forEach((line, i) => {
        tl.fromTo(line.querySelectorAll("[data-char]"),
          { opacity: 0, yPercent: 35, filter: "blur(12px)" },
          { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: INTRO.char, stagger: INTRO.stagger, clearProps: "filter,transform" },
          0.35 + i * 0.12);
      });
      rise(r("buttons"), 0.55, 20, 8, 0.5);
      rise(r("scroll"), 0.6, 20, 8, 0.5);
      rise(r("callout"), 0.95, 16, 10, 0.4);
    }, root);
    return () => ctx.revert();
  }, [ready]);

  // Scroll scene
  useEffect(() => {
    const root = rootRef.current!;
    const q = gsap.utils.selector(root);
    const one = (k: string) => q(`[data-scene="${k}"]`)[0] as HTMLElement;
    const lens = one("lens");
    const blur = { px: 16 };
    const reduced = reducedMotion();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: one("scene"), start: "top top", end: "bottom bottom", scrub: 1 },
      });
      const at = (k: keyof typeof SCENE) => SCENE[k] as readonly number[];
      const track = one("track"), wash = one("wash");

      tl.to(track, { yPercent: -50, ease: "power1.inOut", duration: at("track")[1] }, at("track")[0]);
      tl.fromTo(wash, { opacity: 0 }, { opacity: 1, ease: "power1.inOut", duration: at("wash")[1] }, at("wash")[0]);

      if (reduced) {
        gsap.set(lens, { "--spread": 1 });
        tl.fromTo(lens, { opacity: 0 }, { opacity: 1, duration: at("lens")[1] }, at("lens")[0]);
      } else {
        const hud = one("hud"), ring = one("hud-ring"), scan = one("hud-scan"), mesh = one("hud-mesh");
        const draws = q("[data-draw]");
        tl.to(zoomRef.current, { zoom: 1, ease: "power1.inOut", duration: 1 }, 0)
          .fromTo(hud, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, ease: "power2.out", duration: at("scannerIn")[1] }, at("scannerIn")[0])
          .fromTo(draws, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "power2.out", duration: at("scannerIn")[1] }, at("scannerIn")[0])
          .fromTo(ring, { rotation: -20, svgOrigin: "0 0" }, { rotation: 25, svgOrigin: "0 0", duration: at("ring")[1] }, at("ring")[0])
          .fromTo(scan, { opacity: 0 }, { opacity: 1, duration: at("scan")[1] }, at("scan")[0])
          .fromTo(mesh, { opacity: 0, scale: 0.92, svgOrigin: "0 0" }, { opacity: 1, scale: 1, svgOrigin: "0 0", ease: "power2.out", duration: at("mesh")[1] }, at("mesh")[0])
          .to(zoomRef.current, { extra: 1, ease: "power1.in", duration: at("extra")[1] }, at("extra")[0])
          .to(hud, { opacity: 0, scale: 1.3, ease: "power1.in", duration: at("scannerOut")[1] }, at("scannerOut")[0])
          .fromTo(lens, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, ease: "power2.out", duration: at("lens")[1] }, at("lens")[0])
          .fromTo(blur, { px: 16 }, {
            px: 0, ease: "power2.out", duration: at("lens")[1],
            onUpdate: () => {
              lens.style.filter = blur.px > 0.05 && blur.px < 15.95 ? `blur(${blur.px.toFixed(2)}px)` : "";
            },
          }, at("lens")[0])
          .fromTo(lens, { "--spread": 0 }, { "--spread": 1, ease: "power2.inOut", duration: at("spread")[1] }, at("spread")[0]);
      }
      tl.set({}, {}, SCENE.length);
    }, root);

    return () => { ctx.revert(); lens.style.filter = ""; };
  }, []);

  return (
    <main ref={rootRef}>
      <Header />
      <div className={s.scene} data-scene="scene">
        <div className={s.pin}>
          <div className={s.stage}>
            <PortraitCanvas img={img} state={zoomRef} />
            <div className={s.wash} data-scene="wash" />
            <Hud />
            <LensStack active={active} />
          </div>
          <div className={s.track} data-scene="track">
            <Hero />
            <Features active={active} onActive={setActive} />
          </div>
        </div>
      </div>
    </main>
  );
}
