import s from "./Header.module.css";

const LINKS = ["Technology", "Benefits", "Materials", "Science", "Support"];

export default function Header() {
  return (
    <header className={s.header} data-reveal="header">
      <a href="#" aria-label="Veyra" className={s.logo}>
        <span className={s.mark} aria-hidden="true" />
        Veyra
      </a>
      <nav className={s.nav}>
        {LINKS.map((l) => <a key={l} href="#" className={s.link}>{l}</a>)}
      </nav>
      <a href="#" className={s.cta}>Find a Store</a>
    </header>
  );
}
