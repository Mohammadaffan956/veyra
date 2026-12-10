import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import s from "./PortraitCanvas.module.css";

export type ZoomState = { zoom: number; extra: number };

const IRIS = { x: 2248, y: 907, r: 36 }; // source px
const IRIS_ON_SCREEN = { desktop: 210, mobile: 150 }; // design px

type Props = { img: ImageBitmap | null; state: MutableRefObject<ZoomState> };

export default function PortraitCanvas({ img, state }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const probe = probeRef.current;
    if (!canvas || !probe || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const mq = window.matchMedia("(max-width: 1023px)");
    let W = 0, H = 0, unit = 1, dirty = true, raf = 0;
    let lastZoom = -1, lastExtra = -1;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      unit = probe.getBoundingClientRect().width / 100 || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const { zoom, extra } = state.current;
      if (!W || !H) return;
      if (!dirty && zoom === lastZoom && extra === lastExtra) return;
      dirty = false; lastZoom = zoom; lastExtra = extra;

      const s0 = Math.max(W / img.width, H / img.height);
      const left0 = (W - img.width * s0) / 2;
      const top0 = (H - img.height * s0) * 0.25;
      const q0 = { x: left0 + IRIS.x * s0, y: top0 + IRIS.y * s0 };
      const onScreen = mq.matches ? IRIS_ON_SCREEN.mobile : IRIS_ON_SCREEN.desktop;
      const s1 = (onScreen * unit) / IRIS.r;
      const sc = s0 * Math.pow(s1 / s0, zoom);
      const w = (sc - s0) / (s1 - s0);
      const qx = q0.x + (W / 2 - q0.x) * w;
      const qy = q0.y + (H / 2 - q0.y) * w;
      const scale = sc * (1 + 0.3 * extra);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, IRIS.x - qx / scale, IRIS.y - qy / scale, W / scale, H / scale, 0, 0, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [img, state]);

  return (
    <>
      <canvas ref={canvasRef} className={s.canvas} data-scene="portrait" aria-hidden="true" />
      <div ref={probeRef} className={s.probe} />
    </>
  );
}
