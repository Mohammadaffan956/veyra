import s from "./Chars.module.css";

export default function Chars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`${s.line} ${className ?? ""}`} data-line aria-hidden="true">
      {Array.from(text).map((c, i) => (
        <span key={i} className={s.char} data-char>{c}</span>
      ))}
    </span>
  );
}
