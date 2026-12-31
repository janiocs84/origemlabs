import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { href: "/#projetos", label: "Projetos" },
  { href: "/#servicos", label: "O que fazemos" },
  { href: "/#metodo", label: "Método" },
] as const;

export function Header() {
  return (
    <header className="topbar">
      <Link href="/" aria-label="Origem Labs, página inicial" className="logo">
        <Image src="/img/labs_ink.svg" alt="" width={150} height={47} priority className="on-light" />
        <Image src="/img/labs_01.svg" alt="" width={150} height={47} priority className="on-dark" />
      </Link>
      <nav aria-label="Principal">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="navlink">
            {link.label}
          </Link>
        ))}
        <button type="button" className="round" data-motion aria-pressed="false" aria-label="Pausar animações">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="icon-pause" d="M8 6h3v12H8zM13 6h3v12h-3z" />
            <path className="icon-play" d="M8 5l11 7-11 7z" />
          </svg>
        </button>
        <a href="#contato" className="pill solid">
          Contato
        </a>
      </nav>
    </header>
  );
}
