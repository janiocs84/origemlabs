import Image from "next/image";
import Link from "next/link";
import { MAILTO } from "@/data/site";

const LINKS = [
  { href: "/#projetos", label: "Projetos" },
  { href: "/#servicos", label: "O que fazemos" },
  { href: "/#como", label: "Como funciona" },
] as const;

export function Header() {
  return (
    <header className="wrap flex items-center justify-between gap-4 py-4">
      <Link href="/" aria-label="Origem Labs, página inicial" className="py-1">
        <Image src="/img/labs_ink.svg" alt="Origem Labs" width={150} height={47} priority className="h-10 w-auto" />
      </Link>
      <nav aria-label="Principal" className="flex items-center gap-7">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hidden py-3 font-medium hover:underline md:block">
            {link.label}
          </Link>
        ))}
        <a href={MAILTO} className="btn bg-ink text-white">
          Falar com a gente
        </a>
      </nav>
    </header>
  );
}
